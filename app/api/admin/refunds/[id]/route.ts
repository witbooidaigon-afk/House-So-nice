import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase";
import type { RefundStatus } from "@/types/database";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await requireAdminSession();
  if (denied) return denied;

  const { id } = await params;

  let body: { status?: RefundStatus; admin_notes?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("refund_requests")
    .update({ status: body.status, admin_notes: body.admin_notes })
    .eq("id", id)
    .select("*, bookings(id)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // If approved → mark booking as cancelled + payment as refunded
  if (body.status === "approved" && data.bookings) {
    const bookingId = (data.bookings as { id: string }).id;
    await admin
      .from("bookings")
      .update({
        cancellation_status: "approved",
        payment_status: "refunded",
        booking_status: "cancelled",
      })
      .eq("id", bookingId);

    await admin.from("booking_events").insert({
      booking_id: bookingId,
      event_type: "refund_approved",
      message: "Admin approved cancellation and refund request.",
    });
  }

  if (body.status === "rejected" && data.bookings) {
    const bookingId = (data.bookings as { id: string }).id;
    await admin
      .from("bookings")
      .update({ cancellation_status: "rejected" })
      .eq("id", bookingId);

    await admin.from("booking_events").insert({
      booking_id: bookingId,
      event_type: "refund_rejected",
      message: `Admin rejected cancellation request. Notes: ${body.admin_notes ?? "—"}`,
    });
  }

  return NextResponse.json({ request: data });
}
