import { NextResponse } from "next/server";

import { createSupabaseAdminClient, createSupabaseSSRClient } from "@/lib/supabase";

export async function GET() {
  const ssrClient = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await ssrClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("bookings")
    .select("*")
    .eq("client_id", user.id)
    .order("submitted_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ bookings: data });
}
