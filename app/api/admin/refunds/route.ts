import { NextResponse } from "next/server";

import { requireAdminSession } from "@/lib/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("refund_requests")
    .select("*, bookings(property_address, amount_cents, payment_status, client_name)")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ requests: data });
}
