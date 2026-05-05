import Link from "next/link";

import type { Booking } from "@/types/database";

const STATUS_LABELS: Record<string, string> = {
  pending: "Request Received",
  pending_payment: "Awaiting Payment",
  confirmed: "Payment Confirmed",
  assigned: "Photographer Assigned",
  in_progress: "Shoot In Progress",
  delivered: "Photos Delivered",
  cancelled: "Cancelled",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  pending_payment: "bg-orange-50 text-orange-700 border-orange-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  assigned: "bg-purple-50 text-purple-700 border-purple-200",
  in_progress: "bg-primary/10 text-primary border-primary/20",
  delivered: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-surface-container text-on-surface-variant border-outline",
};

export function BookingStatusCard({ booking }: { booking: Booking }) {
  const label = STATUS_LABELS[booking.booking_status] ?? booking.booking_status;
  const color =
    STATUS_COLORS[booking.booking_status] ??
    "bg-surface-container text-on-surface-variant border-outline";
  const amount = `R${(booking.amount_cents / 100).toLocaleString("en-ZA")}`;

  return (
    <Link
      href={`/client/bookings/${booking.id}`}
      className="block rounded-2xl border border-outline bg-surface-container p-6 transition-colors hover:border-primary"
    >
      <div className="mb-3 flex items-start justify-between gap-4">
        <span
          className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${color}`}
        >
          {label}
        </span>
        <span className="flex-shrink-0 text-sm font-bold text-on-surface">{amount}</span>
      </div>
      <h3 className="mb-1 font-bold text-on-surface">{booking.property_address}</h3>
      <p className="text-sm text-on-surface-variant">
        {booking.property_type && `${booking.property_type} · `}
        {new Date(booking.submitted_at).toLocaleDateString("en-ZA", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </p>
    </Link>
  );
}
