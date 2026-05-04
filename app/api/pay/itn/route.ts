import { NextRequest, NextResponse } from "next/server";

import { isPayfastIP, verifyPayfastITN } from "@/lib/payfast";
import { createSupabaseAdminClient } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  // 1. Check source IP
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded ? forwarded.split(",")[0].trim() : "0.0.0.0";

  if (!isPayfastIP(ip)) {
    console.warn("[itn] Rejected request from non-Payfast IP:", ip);
    return new NextResponse("Forbidden", { status: 403 });
  }

  // 2. Parse form-encoded body (Payfast sends application/x-www-form-urlencoded)
  const text = await request.text();
  const params: Record<string, string> = {};
  for (const pair of text.split("&")) {
    const eqIdx = pair.indexOf("=");
    if (eqIdx === -1) continue;
    const k = decodeURIComponent(pair.slice(0, eqIdx).replace(/\+/g, " "));
    const v = decodeURIComponent(pair.slice(eqIdx + 1).replace(/\+/g, " "));
    params[k] = v;
  }

  // 3. Verify signature + validate with Payfast
  const isValid = await verifyPayfastITN(params);
  if (!isValid) {
    console.error("[itn] ITN verification failed");
    return new NextResponse("Invalid ITN", { status: 400 });
  }

  const { m_payment_id, pf_payment_id, payment_status, amount_gross } = params;

  // 4. Find payment record by merchant reference (m_payment_id = payments.id)
  const admin = createSupabaseAdminClient();
  const { data: payment, error: findErr } = await admin
    .from("payments")
    .select("id, booking_id, amount_cents, status")
    .eq("merchant_reference", m_payment_id)
    .single();

  if (findErr || !payment) {
    console.error("[itn] Payment record not found for m_payment_id:", m_payment_id);
    // Return 200 to prevent Payfast retrying — we log it but can't process it
    return new NextResponse("OK", { status: 200 });
  }

  // 5. Verify amount to prevent tampering
  const expectedAmount = (payment.amount_cents / 100).toFixed(2);
  if (parseFloat(amount_gross) !== parseFloat(expectedAmount)) {
    console.error(
      "[itn] Amount mismatch. Expected:",
      expectedAmount,
      "Got:",
      amount_gross
    );
    return new NextResponse("Amount mismatch", { status: 400 });
  }

  // 6. Idempotency: skip if already processed
  if (payment.status === "paid") {
    return new NextResponse("OK", { status: 200 });
  }

  // 7. Map Payfast status to our status
  const isPaid = payment_status === "COMPLETE";
  const isFailed = payment_status === "FAILED" || payment_status === "CANCELLED";

  const newPaymentStatus = isPaid ? "paid" : isFailed ? "failed" : "initiated";
  const newBookingStatus = isPaid ? "confirmed" : undefined;

  // 8. Update payment record
  await admin
    .from("payments")
    .update({
      status: newPaymentStatus,
      provider_reference: pf_payment_id ?? null,
      raw_itn: params as Record<string, unknown>,
    })
    .eq("id", payment.id);

  // 9. Update booking
  const bookingUpdate: Record<string, unknown> = {
    payment_status: newPaymentStatus,
    payfast_payment_id: pf_payment_id ?? null,
  };
  if (newBookingStatus) bookingUpdate.booking_status = newBookingStatus;

  await admin.from("bookings").update(bookingUpdate).eq("id", payment.booking_id);

  // 10. Log event on confirmed payment
  if (isPaid) {
    await admin.from("booking_events").insert({
      booking_id: payment.booking_id,
      event_type: "payment_confirmed",
      message: `Payment confirmed. Payfast reference: ${pf_payment_id}`,
      metadata: { pf_payment_id, amount_gross, payment_status },
    });
  }

  // Payfast requires HTTP 200 with empty/plain body
  return new NextResponse("OK", { status: 200 });
}
