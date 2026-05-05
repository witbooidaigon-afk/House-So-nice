export const dynamic = "force-dynamic";

import Link from "next/link";
import { notFound } from "next/navigation";

import { BookingActions } from "@/components/admin/booking-actions";
import { createSupabaseAdminClient } from "@/lib/supabase";
import type { Booking, BookingEvent, Payment } from "@/types/database";

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const admin = createSupabaseAdminClient();

  const { data } = await admin
    .from("bookings")
    .select("*, booking_events(*), payments(*)")
    .eq("id", id)
    .single();

  if (!data) notFound();

  const booking = data as Booking & {
    booking_events: BookingEvent[];
    payments: Payment[];
  };

  return (
    <main className="min-h-screen bg-surface pb-24 pt-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/admin/bookings" className="text-sm text-on-surface-variant hover:text-on-surface">
            ← All Bookings
          </Link>
        </div>

        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          Admin — Booking Detail
        </p>
        <h1 className="mb-1 text-2xl font-black leading-tight tracking-tight text-on-surface sm:text-3xl">
          {booking.property_address}
        </h1>
        <p className="mb-8 break-all font-mono text-xs text-on-surface-variant">
          {booking.id} · {booking.client_email}
        </p>

        {/* Summary grid */}
        <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ["Booking Status", booking.booking_status],
            ["Payment Status", booking.payment_status],
            ["Amount", `R${(booking.amount_cents / 100).toLocaleString("en-ZA")}`],
            ["Client", booking.client_name ?? "—"],
            ["Payfast Ref", booking.payfast_payment_id ?? "—"],
            ["Cancellation", booking.cancellation_status ?? "None"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-surface-container p-4">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                {label}
              </p>
              <p className="break-words text-sm font-bold text-on-surface">{value}</p>
            </div>
          ))}
        </section>

        {/* Admin actions */}
        <div className="mb-8">
          <BookingActions bookingId={booking.id} currentStatus={booking.booking_status} />
        </div>

        {/* Payments */}
        {booking.payments?.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
              Payment Records
            </h2>
            {booking.payments.map((p) => (
              <div key={p.id} className="mb-2 rounded-xl bg-surface-container p-4">
                <div className="flex flex-wrap justify-between gap-1 text-sm">
                  <span className="font-bold text-on-surface">
                    {p.provider} · {p.status}
                  </span>
                  <span className="text-on-surface-variant">
                    R{(p.amount_cents / 100).toLocaleString("en-ZA")}
                  </span>
                </div>
                {p.provider_reference && (
                  <p className="mt-1 break-all font-mono text-xs text-on-surface-variant">
                    Ref: {p.provider_reference}
                  </p>
                )}
                <p className="mt-1 text-xs text-on-surface-variant">
                  {new Date(p.created_at).toLocaleString("en-ZA")}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Event log */}
        <section>
          <h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
            Event Log
          </h2>
          {booking.booking_events?.length ? (
            [...booking.booking_events]
              .sort(
                (a, b) =>
                  new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
              )
              .map((e) => (
                <div key={e.id} className="mb-2 rounded-xl bg-surface-container p-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">
                    {e.event_type}
                  </p>
                  <p className="mt-1 text-sm text-on-surface">{e.message ?? "—"}</p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    {new Date(e.created_at).toLocaleString("en-ZA")}
                  </p>
                </div>
              ))
          ) : (
            <p className="text-sm text-on-surface-variant">No events yet.</p>
          )}
        </section>
      </div>
    </main>
  );
}
