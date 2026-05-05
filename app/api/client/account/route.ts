import { NextResponse } from "next/server";

import { createSupabaseAdminClient, createSupabaseSSRClient } from "@/lib/supabase";

export async function DELETE() {
  const ssrClient = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await ssrClient.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const uid = user.id;

  // Get all booking IDs owned by this user so we can clean up child rows
  const { data: bookings } = await admin.from("bookings").select("id").eq("client_id", uid);
  const bookingIds = (bookings ?? []).map((b) => b.id);

  if (bookingIds.length > 0) {
    await admin.from("booking_events").delete().in("booking_id", bookingIds);
    await admin.from("payments").delete().in("booking_id", bookingIds);
    await admin.from("refund_requests").delete().in("booking_id", bookingIds);
  }

  await admin.from("refund_requests").delete().eq("client_id", uid);
  await admin.from("bookings").delete().eq("client_id", uid);

  // Deleting the auth user cascades to public.profiles
  const { error } = await admin.auth.admin.deleteUser(uid);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
