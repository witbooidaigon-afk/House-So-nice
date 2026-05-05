"use client";

import { FormEvent, useState } from "react";

export function CancelRequestForm({ bookingId }: { bookingId: string }) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch(`/api/client/bookings/${bookingId}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });

    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    if (!res.ok) {
      setError(data?.error ?? "Request failed. Please try again.");
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  };

  if (success) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
        Cancellation request submitted. We will review it within 24 hours and contact you by
        email.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Please explain why you'd like to cancel this booking…"
        required
        rows={4}
        className="w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-sm text-on-surface outline-none focus:border-primary"
      />
      <button
        type="submit"
        disabled={loading || !reason.trim()}
        className="self-start rounded-full border border-red-300 px-6 py-2 text-sm font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40"
      >
        {loading ? "Submitting…" : "Request Cancellation / Refund"}
      </button>
    </form>
  );
}
