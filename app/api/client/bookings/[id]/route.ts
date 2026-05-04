import { NextResponse } from "next/server";

import { createSupabaseAdminClient, createSupabaseSSRClient } from "@/lib/supabase";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ssrClient = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await ssrClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createSupabaseAdminClient();
  const { data: booking, error } = await admin
    .from("bookings")
    .select("*, booking_events(*)")
    .eq("id", id)
    .eq("client_id", user.id)
    .single();

  if (error || !booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ booking });
}
