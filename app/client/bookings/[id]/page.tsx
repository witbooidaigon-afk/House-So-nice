export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import "leaflet/dist/leaflet.css";

import { CancelRequestForm } from "@/components/client/cancel-request-form";
import { ClientNav } from "@/components/client/client-nav";
import PhotographerTrackerLoader from "@/components/client/photographer-tracker-loader";
import { requireClientAuth } from "@/lib/require-client-auth";
import { createSupabaseAdminClient } from "@/lib/supabase";
import type { Booking, BookingEvent } from "@/types/database";

const STATUS_STEPS = [
  "pending_payment",
  "confirmed",
  "assigned",
  "in_progress",
  "delivered",
] as const;

type StatusStep = (typeof STATUS_STEPS)[number];

const STEP_LABELS: Record<StatusStep, string> = {
  pending_payment: "Payment",
  confirmed: "Confirmed",
  assigned: "Photographer Assigned",
  in_progress: "Shoot Day",
  delivered: "Photos Delivered",
};

export default async function ClientBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await requireClientAuth();

  const admin = createSupabaseAdminClient();
  const [{ data }, { data: shoot }] = await Promise.all([
    admin
      .from("bookings")
      .select("*, booking_events(*)")
      .eq("id", id)
      .eq("client_id", user!.id)
      .single(),
    admin
      .from("shoots")
      .select("status, photographer_lat, photographer_lng")
      .eq("booking_id", id)
      .maybeSingle(),
  ]);

  if (!data) notFound();

  const booking = data as Booking & { booking_events: BookingEvent[] };
  const currentIndex = STATUS_STEPS.indexOf(booking.booking_status as StatusStep);
  const canCancel = !["delivered", "cancelled"].includes(booking.booking_status);
  const hasCancellationPending = booking.cancellation_status === "requested";

  return (
    <>
      <ClientNav backHref="/client/dashboard" backLabel="Dashboard" />
      <main className="min-h-screen bg-surface pb-24 pt-24">
      <div className="mx-auto max-w-2xl px-6">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          Booking Detail
        </p>
        <h1 className="mb-1 text-3xl font-black tracking-tight text-on-surface">
          {booking.property_address}
        </h1>
        <p className="mb-10 font-mono text-xs text-on-surface-variant">
          {booking.id.slice(0, 8).toUpperCase()} ·{" "}
          {new Date(booking.submitted_at).toLocaleDateString("en-ZA", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>

        {/* Status stepper */}
        <section className="mb-10 overflow-x-auto">
          <div className="flex min-w-max items-center gap-1">
            {STATUS_STEPS.map((step, i) => {
              const done = i <= currentIndex;
              return (
                <div key={step} className="flex items-center gap-1">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        done
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container text-on-surface-variant"
                      }`}
                    >
                      {i + 1}
                    </div>
                    <span
                      className={`max-w-[72px] text-center text-[10px] leading-tight ${
                        done ? "font-bold text-on-surface" : "text-on-surface-variant"
                      }`}
                    >
                      {STEP_LABELS[step]}
                    </span>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div
                      className={`mb-4 h-px w-8 flex-shrink-0 ${
                        i < currentIndex ? "bg-primary" : "bg-outline"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Booking summary */}
        <section className="mb-10 grid grid-cols-2 gap-3">
          {[
            ["Service", booking.service_name],
            ["Amount", `R${(booking.amount_cents / 100).toLocaleString("en-ZA")}`],
            ["Payment", booking.payment_status],
            ["Status", booking.booking_status],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-surface-container p-4">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                {label}
              </p>
              <p className="text-sm font-bold text-on-surface">{value}</p>
            </div>
          ))}
        </section>

        {/* Event log */}
        {booking.booking_events?.length > 0 && (
          <section className="mb-10">
            <h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
              Updates
            </h2>
            <div className="flex flex-col gap-3">
              {[...booking.booking_events]
                .sort(
                  (a, b) =>
                    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                )
                .map((event) => (
                  <div key={event.id} className="rounded-xl bg-surface-container p-4">
                    <p className="text-sm text-on-surface">{event.message ?? event.event_type}</p>
                    <p className="mt-1 text-xs text-on-surface-variant">
                      {new Date(event.created_at).toLocaleString("en-ZA")}
                    </p>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* Live tracking */}
        <PhotographerTrackerLoader bookingId={id} initialShoot={shoot} />

        {/* Cancellation */}
        {canCancel && (
          <section>
            <h2 className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-on-surface-variant">
              Request Cancellation
            </h2>
            {hasCancellationPending ? (
              <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-700">
                A cancellation request is pending review. We will contact you within 24 hours.
              </div>
            ) : (
              <CancelRequestForm bookingId={booking.id} />
            )}
          </section>
        )}
      </div>
    </main>
    </>
  );
}
