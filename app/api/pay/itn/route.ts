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
  if (!m_payment_id) {
    return new NextResponse("Missing m_payment_id", { status: 400 });
  }

  // 4. Find the payment row using the merchant payment ID sent to Payfast.
  const admin = createSupabaseAdminClient();
  let paymentLookup = await admin
    .from("payments")
    .select("id, booking_id, amount_cents, status, merchant_reference")
    .eq("id", m_payment_id)
    .maybeSingle();

  if (!paymentLookup.data) {
    paymentLookup = await admin
      .from("payments")
      .select("id, booking_id, amount_cents, status, merchant_reference")
      .eq("merchant_reference", m_payment_id)
      .maybeSingle();
  }

  const { data: payment, error: findErr } = paymentLookup;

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
  const newPaymentStatus =
    payment_status === "COMPLETE"
      ? "paid"
      : payment_status === "FAILED"
        ? "failed"
        : payment_status === "CANCELLED"
          ? "cancelled"
          : "initiated";
  const statusChanged = payment.status !== newPaymentStatus;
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

  // 10. Log meaningful terminal payment events once per status change.
  if (statusChanged && newPaymentStatus !== "initiated") {
    const eventType =
      newPaymentStatus === "paid"
        ? "payment_confirmed"
        : newPaymentStatus === "failed"
          ? "payment_failed"
          : "payment_cancelled";
    const message =
      newPaymentStatus === "paid"
        ? `Payment confirmed. Payfast reference: ${pf_payment_id}`
        : newPaymentStatus === "failed"
          ? "Payment failed on Payfast."
          : "Payment was cancelled on Payfast.";

    await admin.from("booking_events").insert({
      booking_id: payment.booking_id,
      event_type: eventType,
      message,
      metadata: { pf_payment_id, amount_gross, payment_status },
    });
  }

  // 11. Push-notify the photographer when payment is confirmed
  if (isPaid) {
    const { data: config } = await admin
      .from("photographer_config")
      .select("push_token")
      .eq("id", 1)
      .maybeSingle();

    if (config?.push_token) {
      const { data: bookingData } = await admin
        .from("bookings")
        .select("property_address")
        .eq("id", payment.booking_id)
        .maybeSingle();

      await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: config.push_token,
          title: "New paid booking",
          body: `${bookingData?.property_address ?? "New property"} — payment confirmed`,
          data: { bookingId: payment.booking_id },
        }),
      });
    }
  }

  // Payfast requires HTTP 200 with empty/plain body
  return new NextResponse("OK", { status: 200 });
}
