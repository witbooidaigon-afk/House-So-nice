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

export default async function AdminBookingsPage() {
  const admin = createSupabaseAdminClient();
  const { data: bookings } = await admin
    .from("bookings")
    .select("*")
    .order("submitted_at", { ascending: false });

  return (
    <main className="min-h-screen bg-surface pb-24 pt-24">
      <div className="mx-auto max-w-6xl px-6">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              Admin
            </p>
            <h1 className="text-4xl font-black tracking-tight text-on-surface">All Bookings</h1>
          </div>
          <Link
            href="/admin/refunds"
            className="rounded-full border border-outline px-5 py-2 text-sm font-bold text-on-surface hover:border-primary"
          >
            Refund Requests →
          </Link>
        </header>

        <div className="overflow-x-auto rounded-2xl border border-outline">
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
                <tr key={b.id} className="border-b border-outline last:border-0">
                  <td className="px-4 py-3 font-medium text-on-surface">
                    {b.property_address}
                  </td>
                  <td className="px-4 py-3 text-on-surface-variant">
                    <div>{b.client_name}</div>
                    <div className="text-xs">{b.client_email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-surface-container px-2 py-0.5 text-xs font-bold text-on-surface">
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
