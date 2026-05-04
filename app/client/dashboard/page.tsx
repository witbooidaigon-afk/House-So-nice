import Link from "next/link";

import { BookingStatusCard } from "@/components/client/booking-status-card";
import { createSupabaseAdminClient, createSupabaseSSRClient } from "@/lib/supabase";
import type { Booking } from "@/types/database";

export default async function ClientDashboardPage() {
  const ssrClient = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await ssrClient.auth.getUser();

  const admin = createSupabaseAdminClient();
  const { data: bookings } = await admin
    .from("bookings")
    .select("*")
    .eq("client_id", user!.id)
    .order("submitted_at", { ascending: false });

  return (
    <main className="min-h-screen bg-surface pb-24 pt-24">
      <div className="mx-auto max-w-3xl px-6">
        <header className="mb-10">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
            My Account
          </p>
          <h1 className="text-4xl font-black tracking-tight text-on-surface">Dashboard</h1>
          <p className="mt-2 text-sm text-on-surface-variant">{user!.email}</p>
        </header>

        {!bookings?.length ? (
          <div className="rounded-2xl border border-outline bg-surface-container p-10 text-center">
            <p className="mb-2 font-bold text-on-surface">No bookings yet</p>
            <p className="mb-6 text-sm text-on-surface-variant">
              Book a photoshoot to get started.
            </p>
            <Link
              href="/booking"
              className="inline-block rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary"
            >
              Book a Shoot
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm font-bold text-on-surface">
                {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
              </p>
              <Link
                href="/booking"
                className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-on-primary"
              >
                + New Booking
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              {(bookings as Booking[]).map((b) => (
                <BookingStatusCard key={b.id} booking={b} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
