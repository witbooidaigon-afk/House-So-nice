import Link from "next/link";
import { notFound } from "next/navigation";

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
    <main className="min-h-screen bg-surface pb-24 pt-24">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/admin/bookings" className="text-sm text-on-surface-variant hover:text-on-surface">
            ← All Bookings
          </Link>
        </div>

        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          Admin — Booking Detail
        </p>
        <h1 className="mb-1 text-3xl font-black tracking-tight text-on-surface">
          {booking.property_address}
        </h1>
        <p className="mb-10 font-mono text-xs text-on-surface-variant">
          {booking.id} · {booking.client_email}
        </p>

        {/* Summary grid */}
        <section className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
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
              <p className="text-sm font-bold text-on-surface">{value}</p>
            </div>
          ))}
        </section>

        {/* Payments */}
        {booking.payments?.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
              Payment Records
            </h2>
            {booking.payments.map((p) => (
              <div key={p.id} className="mb-2 rounded-xl bg-surface-container p-4">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-on-surface">
                    {p.provider} · {p.status}
                  </span>
                  <span className="text-on-surface-variant">
                    R{(p.amount_cents / 100).toLocaleString("en-ZA")}
                  </span>
                </div>
                {p.provider_reference && (
                  <p className="mt-1 font-mono text-xs text-on-surface-variant">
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
        <section className="mb-10">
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

        {/* Admin actions note */}
        <section className="rounded-xl bg-surface-container p-4 text-xs text-on-surface-variant">
          <p className="mb-2 font-bold text-on-surface">Admin Actions (API)</p>
          <p className="mb-1">Update status or assign photographer:</p>
          <code className="block rounded bg-surface p-2 font-mono">
            PATCH /api/admin/bookings/{"{id}"} ·{" "}
            {`{ "booking_status": "assigned", "photographer_id": "uuid" }`}
          </code>
        </section>
      </div>
    </main>
  );
}
