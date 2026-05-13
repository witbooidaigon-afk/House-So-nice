export const dynamic = "force-dynamic";

import Link from "next/link";

import { ClientNav } from "@/components/client/client-nav";
import { createSupabaseAdminClient } from "@/lib/supabase";
import type { Booking } from "@/types/database";

export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ booking_id?: string }>;
}) {
  const { booking_id } = await searchParams;

  let booking: Booking | null = null;

  if (booking_id) {
    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("bookings")
      .select("*")
      .eq("id", booking_id)
      .single();
    booking = data;
  }

  const paymentStatus = booking?.payment_status;
  const isPaid = paymentStatus === "paid";
  const isFailed = paymentStatus === "failed" || paymentStatus === "cancelled";

  return (
    <>
      <ClientNav backHref="/" backLabel="Home" />
      <main className="flex min-h-screen items-center justify-center bg-surface p-8">
      <div className="max-w-lg text-center">
        {isPaid ? (
          <>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-primary">
              Payment Confirmed
            </p>
            <h1 className="mb-4 text-4xl font-black tracking-tight text-on-surface">
              Booking Confirmed
            </h1>
            <p className="mb-2 text-on-surface-variant">
              Your R3,000 payment was received. We will be in touch shortly to confirm your
              shoot date.
            </p>
            {booking_id && (
              <p className="mb-8 font-mono text-xs text-on-surface-variant">
                Booking {booking_id.slice(0, 8).toUpperCase()}
              </p>
            )}
            <Link
              href="/client/dashboard"
              className="inline-block rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary"
            >
              View My Dashboard
            </Link>
          </>
        ) : isFailed ? (
          <>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-on-surface-variant">
              Payment Not Completed
            </p>
            <h1 className="mb-4 text-4xl font-black tracking-tight text-on-surface">
              Payment Failed or Cancelled
            </h1>
            <p className="mb-8 text-on-surface-variant">
              Your booking request was saved, but the Payfast payment did not complete. You can
              try again from your dashboard.
            </p>
            <Link
              href="/client/dashboard"
              className="inline-block rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary"
            >
              View My Dashboard
            </Link>
          </>
        ) : (
          <>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-on-surface-variant">
              Processing
            </p>
            <h1 className="mb-4 text-4xl font-black tracking-tight text-on-surface">
              Payment Pending
            </h1>
            <p className="mb-8 text-on-surface-variant">
              Your payment is being processed. Check your dashboard for status updates — it
              may take a minute to confirm.
            </p>
            <Link
              href="/client/dashboard"
              className="inline-block rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary"
            >
              View My Dashboard
            </Link>
          </>
        )}
      </div>
    </main>
    </>
  );
}
