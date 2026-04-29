import { createClient } from "npm:@supabase/supabase-js@2";

type BookingWebhookPayload = {
  record?: {
    id?: string;
    property_address?: string | null;
  };
  id?: string;
  property_address?: string | null;
};

const headers = {
  "Content-Type": "application/json",
};

function getBookingRecord(payload: BookingWebhookPayload) {
  return payload.record ?? payload;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers });
  }

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed." }), {
      status: 405,
      headers,
    });
  }

  let payload: BookingWebhookPayload;

  try {
    payload = (await request.json()) as BookingWebhookPayload;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid webhook payload." }), {
      status: 400,
      headers,
    });
  }

  const booking = getBookingRecord(payload);
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  let pushToken = Deno.env.get("EXPO_PUSH_TOKEN") ?? null;

  if (supabaseUrl && serviceRoleKey) {
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data } = await admin
      .from("photographer_config")
      .select("push_token")
      .eq("id", 1)
      .maybeSingle();

    pushToken = data?.push_token ?? pushToken;
  }

  if (!pushToken) {
    return new Response(
      JSON.stringify({ ok: true, skipped: "No Expo push token configured." }),
      { status: 202, headers }
    );
  }

  const expoResponse = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers,
    body: JSON.stringify({
      to: pushToken,
      title: "New Booking",
      body: booking.property_address
        ? `New booking at ${booking.property_address}`
        : "A new property booking has been submitted.",
      sound: "default",
      data: {
        bookingId: booking.id ?? null,
        propertyAddress: booking.property_address ?? null,
      },
    }),
  });

  const expoResult = await expoResponse.json().catch(() => null);

  return new Response(
    JSON.stringify({
      ok: expoResponse.ok,
      expo: expoResult,
    }),
    {
      status: expoResponse.ok ? 200 : 500,
      headers,
    }
  );
});
