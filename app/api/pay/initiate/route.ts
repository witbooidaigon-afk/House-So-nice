import { NextResponse } from "next/server";

import { buildPayfastFields, getPayfastUrl } from "@/lib/payfast";
import { resolveRequestOrigin } from "@/lib/site-url";
import { createSupabaseAdminClient, createSupabaseSSRClient } from "@/lib/supabase";

export async function POST(request: Request) {
  // 1. Verify client is authenticated
  const ssrClient = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await ssrClient.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Parse booking payload
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const propertyAddress =
    typeof body.property_address === "string" ? body.property_address.trim() : "";
  const clientName = typeof body.client_name === "string" ? body.client_name.trim() : "";
  const clientEmail = typeof body.client_email === "string" ? body.client_email.trim() : "";

  if (!propertyAddress || !clientName || !clientEmail) {
    return NextResponse.json(
      { error: "property_address, client_name, and client_email are required." },
      { status: 400 }
    );
  }

  const admin = createSupabaseAdminClient();
  const siteOrigin = resolveRequestOrigin(request);
  const missingConfig = [
    !process.env.PAYFAST_MERCHANT_ID ? "PAYFAST_MERCHANT_ID" : null,
    !process.env.PAYFAST_MERCHANT_KEY ? "PAYFAST_MERCHANT_KEY" : null,
  ].filter(Boolean);

  if (missingConfig.length > 0) {
    return NextResponse.json(
      { error: `Missing Payfast configuration: ${missingConfig.join(", ")}.` },
      { status: 500 }
    );
  }

  // 3. Create booking record with pending_payment status
  const { data: booking, error: bookingErr } = await admin
    .from("bookings")
    .insert({
      client_id: user.id,
      property_address: propertyAddress,
      property_type: typeof body.property_type === "string" ? body.property_type : null,
      timing_preference:
        typeof body.timing_preference === "string" ? body.timing_preference : null,
      client_name: clientName,
      client_email: clientEmail,
      add_ons: Array.isArray(body.add_ons) ? body.add_ons : [],
      notes: typeof body.notes === "string" ? body.notes : null,
      booking_status: "pending_payment",
      payment_status: "initiated",
      amount_cents: 300000,
      currency: "ZAR",
      service_name: "Real Estate Photography",
    })
    .select("id")
    .single();

  if (bookingErr || !booking) {
    console.error("[pay/initiate] booking insert error:", bookingErr);
    return NextResponse.json({ error: "Failed to create booking." }, { status: 500 });
  }

  // 4. Create payment record
  const { data: payment, error: paymentErr } = await admin
    .from("payments")
    .insert({
      booking_id: booking.id,
      provider: "payfast",
      amount_cents: 300000,
      status: "initiated",
      merchant_reference: booking.id,
    })
    .select("id")
    .single();

  if (paymentErr || !payment) {
    console.error("[pay/initiate] payment insert error:", paymentErr);
    await admin
      .from("bookings")
      .update({ payment_status: "failed" })
      .eq("id", booking.id);
    return NextResponse.json({ error: "Failed to create payment record." }, { status: 500 });
  }

  // 5. Store payment ID on booking for cross-reference
  await admin.from("bookings").update({ payfast_m_payment_id: payment.id }).eq("id", booking.id);

  // 6. Log booking event
  await admin.from("booking_events").insert({
    booking_id: booking.id,
    actor_id: user.id,
    event_type: "payment_initiated",
    message: "Client initiated payment",
  });

  // 7. Build Payfast fields with signature
  const nameParts = clientName.split(" ");
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(" ") || firstName;

  const payfastFields = buildPayfastFields({
    bookingId: booking.id,
    merchantReference: payment.id,
    amountCents: 300000,
    itemName: "House So Nice - Real Estate Photography",
    clientFirstName: firstName,
    clientLastName: lastName,
    clientEmail: user.email ?? clientEmail,
    returnUrl: `${siteOrigin}/payment/return?booking_id=${booking.id}`,
    cancelUrl: `${siteOrigin}/payment/cancel?booking_id=${booking.id}`,
    notifyUrl: `${siteOrigin}/api/pay/itn`,
  });

  return NextResponse.json({
    bookingId: booking.id,
    payfastUrl: getPayfastUrl(),
    fields: payfastFields,
  });
}
