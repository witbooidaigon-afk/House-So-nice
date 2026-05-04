import Link from "next/link";

import { createSupabaseAdminClient } from "@/lib/supabase";
import type { RefundRequest } from "@/types/database";

const STATUS_COLORS: Record<string, string> = {
  requested: "bg-orange-50 text-orange-700 border-orange-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-gray-50 text-gray-500 border-gray-200",
  refunded: "bg-blue-50 text-blue-700 border-blue-200",
};

type RefundWithBooking = RefundRequest & {
  bookings: {
    property_address: string;
    amount_cents: number;
    client_name: string | null;
    payment_status: string;
  } | null;
};

export default async function AdminRefundsPage() {
  const admin = createSupabaseAdminClient();
  const { data: requests } = await admin
    .from("refund_requests")
    .select("*, bookings(property_address, amount_cents, client_name, payment_status)")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-surface pb-24 pt-24">
      <div className="mx-auto max-w-4xl px-6">
        <header className="mb-10 flex items-center gap-4">
          <Link
            href="/admin/bookings"
            className="text-sm text-on-surface-variant hover:text-on-surface"
          >
            ← All Bookings
          </Link>
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
              Admin
            </p>
            <h1 className="text-4xl font-black tracking-tight text-on-surface">
              Refund Requests
            </h1>
          </div>
        </header>

        {!requests?.length ? (
          <p className="text-sm text-on-surface-variant">No refund requests yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {(requests as RefundWithBooking[]).map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-outline bg-surface-container p-6"
              >
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-bold text-on-surface">
                      {r.bookings?.property_address ?? "Unknown property"}
                    </p>
                    <p className="text-sm text-on-surface-variant">
                      {r.bookings?.client_name ?? "Unknown client"}
                    </p>
                  </div>
                  <span
                    className={`flex-shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${
                      STATUS_COLORS[r.status] ??
                      "bg-surface-container text-on-surface-variant border-outline"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                <p className="mb-3 text-sm text-on-surface-variant">{r.reason}</p>

                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span>
                    Amount: R
                    {((r.bookings?.amount_cents ?? 0) / 100).toLocaleString("en-ZA")} ·
                    Payment: {r.bookings?.payment_status ?? "—"}
                  </span>
                  <span>{new Date(r.created_at).toLocaleDateString("en-ZA")}</span>
                </div>

                {r.admin_notes && (
                  <p className="mt-2 rounded-lg bg-surface p-2 text-xs text-on-surface-variant">
                    Admin notes: {r.admin_notes}
                  </p>
                )}

                {r.status === "requested" && (
                  <div className="mt-4 rounded-lg bg-surface p-3 font-mono text-xs text-on-surface-variant">
                    PATCH /api/admin/refunds/{r.id}{" "}
                    {`{ "status": "approved" | "rejected", "admin_notes": "..." }`}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
