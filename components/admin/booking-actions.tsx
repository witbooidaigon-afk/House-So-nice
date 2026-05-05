"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { BookingStatus } from "@/types/database";

const STATUS_FLOW: { label: string; status: BookingStatus; style: string }[] = [
  { label: "Confirm", status: "confirmed", style: "bg-green-600 hover:bg-green-700 text-white" },
  { label: "Assign", status: "assigned", style: "bg-blue-600 hover:bg-blue-700 text-white" },
  { label: "In Progress", status: "in_progress", style: "bg-orange-500 hover:bg-orange-600 text-white" },
  { label: "Delivered", status: "delivered", style: "bg-primary hover:opacity-90 text-white" },
  { label: "Cancel", status: "cancelled", style: "bg-red-600 hover:bg-red-700 text-white" },
];

export function BookingActions({
  bookingId,
  currentStatus,
}: {
  bookingId: string;
  currentStatus: BookingStatus;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<BookingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function updateStatus(status: BookingStatus) {
    setLoading(status);
    setError(null);
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ booking_status: status }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Failed to update");
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(null);
    }
  }

  const available = STATUS_FLOW.filter((s) => s.status !== currentStatus);

  return (
    <section className="rounded-xl border border-outline bg-surface-container p-4">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-on-surface-variant">
        Update Booking Status
      </p>
      <div className="flex flex-wrap gap-2">
        {available.map(({ label, status, style }) => (
          <button
            key={status}
            onClick={() => updateStatus(status)}
            disabled={loading !== null}
            className={`rounded-full px-4 py-2 text-sm font-bold transition-opacity disabled:opacity-50 ${style}`}
          >
            {loading === status ? "Saving…" : label}
          </button>
        ))}
      </div>
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
    </section>
  );
}
