export const dynamic = "force-dynamic";

import Link from "next/link";

import { createSupabaseAdminClient } from "@/lib/supabase";
import type { Booking } from "@/types/database";

const PAYMENT_COLORS: Record<string, string> = {
  paid: "bg-green-50 text-green-700",
  initiated: "bg-orange-50 text-orange-700",
  unpaid: "bg-yellow-50 text-yellow-700",
  failed: "bg-red-50 text-red-700",
  refunded: "bg-gray-50 text-gray-500",
};

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-green-50 text-green-700",
  assigned: "bg-blue-50 text-blue-700",
  in_progress: "bg-orange-50 text-orange-700",
  delivered: "bg-primary/10 text-primary",
  cancelled: "bg-red-50 text-red-500",
  pending: "bg-surface-container text-on-surface",
  pending_payment: "bg-yellow-50 text-yellow-700",
};

export default async function AdminBookingsPage() {
  const admin = createSupabaseAdminClient();
  const { data: bookings } = await admin
    .from("bookings")
    .select("*")
    .order("submitted_at", { ascending: false });

  return (
    <main className="min-h-screen bg-surface pb-24 pt-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              Admin
            </p>
            <h1 className="text-3xl font-black tracking-tight text-on-surface sm:text-4xl">
              All Bookings
            </h1>
          </div>
          <Link
            href="/admin/refunds"
            className="flex-shrink-0 rounded-full border border-outline px-4 py-2 text-sm font-bold text-on-surface hover:border-primary"
          >
            Refunds →
          </Link>
        </header>

        {/* Mobile cards */}
        <div className="flex flex-col gap-3 lg:hidden">
          {((bookings as Booking[]) ?? []).map((b) => (
            <Link
              key={b.id}
              href={`/admin/bookings/${b.id}`}
              className="block rounded-2xl border border-outline bg-surface-container p-4 hover:border-primary"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <p className="font-bold text-on-surface leading-snug">{b.property_address}</p>
                <span
                  className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                    STATUS_COLORS[b.booking_status] ?? "bg-surface-container text-on-surface"
                  }`}
                >
                  {b.booking_status}
                </span>
              </div>
              <p className="mb-1 text-sm text-on-surface-variant">{b.client_name}</p>
              <p className="mb-3 text-xs text-on-surface-variant">{b.client_email}</p>
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    PAYMENT_COLORS[b.payment_status] ?? "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  {b.payment_status}
                </span>
                <div className="flex items-center gap-3 text-xs text-on-surface-variant">
                  <span className="font-bold text-on-surface">
                    R{(b.amount_cents / 100).toLocaleString("en-ZA")}
                  </span>
                  <span>{new Date(b.submitted_at).toLocaleDateString("en-ZA")}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden overflow-x-auto rounded-2xl border border-outline lg:block">
          <table className="w-full text-sm">
            <thead className="border-b border-outline bg-surface-container">
              <tr>
                {["Property", "Client", "Booking Status", "Payment", "Amount", "Date", ""].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-on-surface-variant"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {((bookings as Booking[]) ?? []).map((b) => (
                <tr key={b.id} className="border-b border-outline last:border-0 hover:bg-surface-container/50">
                  <td className="px-4 py-3 font-medium text-on-surface">
                    {b.property_address}
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    <div>{b.client_name}</div>
                    <div className="text-xs">{b.client_email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        STATUS_COLORS[b.booking_status] ?? "bg-surface-container text-on-surface"
                      }`}
                    >
                      {b.booking_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        PAYMENT_COLORS[b.payment_status] ?? "bg-surface-container text-on-surface-variant"
                      }`}
                    >
                      {b.payment_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-on-surface">
                    R{(b.amount_cents / 100).toLocaleString("en-ZA")}
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    {new Date(b.submitted_at).toLocaleDateString("en-ZA")}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="font-bold text-primary hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
