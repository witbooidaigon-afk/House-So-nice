import { NextResponse } from "next/server";

import { createSupabaseAdminClient } from "@/lib/supabase";

type BookingPayload = {
  property_address?: unknown;
  property_type?: unknown;
  timing_preference?: unknown;
  client_name?: unknown;
  client_email?: unknown;
  add_ons?: unknown;
  notes?: unknown;
};

function asTrimmedText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function asTextArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

export async function POST(request: Request) {
  let body: BookingPayload;

  try {
    body = (await request.json()) as BookingPayload;
  } catch {
    return NextResponse.json({ error: "Invalid booking payload." }, { status: 400 });
  }

  const booking = {
    property_address: asTrimmedText(body.property_address),
    property_type: asTrimmedText(body.property_type) || null,
    timing_preference: asTrimmedText(body.timing_preference) || null,
    client_name: asTrimmedText(body.client_name),
    client_email: asTrimmedText(body.client_email),
    add_ons: asTextArray(body.add_ons),
    notes: asTrimmedText(body.notes) || null,
  };

  if (!booking.property_address || !booking.client_name || !booking.client_email) {
    return NextResponse.json(
      { error: "Property address, client name, and client email are required." },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.from("bookings").insert(booking).select("*").single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ booking: data }, { status: 201 });
}
