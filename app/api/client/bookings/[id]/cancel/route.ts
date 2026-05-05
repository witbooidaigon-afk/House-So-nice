import { NextResponse } from "next/server";

import { createSupabaseAdminClient, createSupabaseSSRClient } from "@/lib/supabase";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ssrClient = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await ssrClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { reason?: unknown };
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!reason) return NextResponse.json({ error: "Reason is required." }, { status: 400 });

  const admin = createSupabaseAdminClient();

  // Verify booking belongs to this client
  const { data: booking } = await admin
    .from("bookings")
    .select("id, booking_status, payment_status")
    .eq("id", id)
    .eq("client_id", user.id)
    .single();

  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  if (booking.booking_status === "delivered" || booking.booking_status === "cancelled") {
    return NextResponse.json(
      { error: "Cannot request cancellation for this booking." },
      { status: 400 }
    );
  }

  // Check no pending request already exists
  const { data: existing } = await admin
    .from("refund_requests")
    .select("id")
    .eq("booking_id", id)
    .eq("status", "requested")
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      { error: "A cancellation request is already pending." },
      { status: 409 }
    );
  }

  const { error: insertErr } = await admin.from("refund_requests").insert({
    booking_id: id,
    client_id: user.id,
    reason,
    status: "requested",
  });

  if (insertErr) return NextResponse.json({ error: insertErr.message }, { status: 500 });

  await admin
    .from("bookings")
    .update({ cancellation_status: "requested" })
    .eq("id", id);

  await admin.from("booking_events").insert({
    booking_id: id,
    actor_id: user.id,
    event_type: "cancellation_requested",
    message: `Client requested cancellation: ${reason}`,
  });

  return NextResponse.json({ success: true });
}
