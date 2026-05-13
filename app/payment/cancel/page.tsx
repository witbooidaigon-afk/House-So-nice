import Link from "next/link";

import { ClientNav } from "@/components/client/client-nav";

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ booking_id?: string }>;
}) {
  const { booking_id } = await searchParams;

  return (
    <>
      <ClientNav backHref="/" backLabel="Home" />
      <main className="flex min-h-screen items-center justify-center bg-surface p-8">
      <div className="max-w-lg text-center">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-on-surface-variant">
          Cancelled
        </p>
        <h1 className="mb-4 text-4xl font-black tracking-tight text-on-surface">
          Payment Cancelled
        </h1>
        <p className="mb-4 text-on-surface-variant">
          Your payment was cancelled. Your booking slot has not been confirmed. You can
          try again or contact us for assistance.
        </p>
        {booking_id && (
          <p className="mb-8 font-mono text-xs text-on-surface-variant">
            Reference: {booking_id.slice(0, 8).toUpperCase()}
          </p>
        )}
        <div className="flex justify-center gap-4">
          <Link
            href="/booking"
            className="rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary"
          >
            Try Again
          </Link>
          <Link
            href="/"
            className="rounded-full border border-outline px-8 py-3 text-sm font-bold text-on-surface"
          >
            Go Home
          </Link>
        </div>
      </div>
    </main>
    </>
  );
}
