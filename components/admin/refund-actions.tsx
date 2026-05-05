"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RefundActions({ refundId }: { refundId: string }) {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState<"approved" | "rejected" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(status: "approved" | "rejected") {
    setLoading(status);
    setError(null);
    try {
      const res = await fetch(`/api/admin/refunds/${refundId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, admin_notes: notes || undefined }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Failed");
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Admin notes (optional)"
        rows={2}
        className="w-full rounded-lg border border-outline bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
      />
      <div className="flex gap-2">
        <button
          onClick={() => act("approved")}
          disabled={loading !== null}
          className="flex-1 rounded-full bg-green-600 py-2 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
        >
          {loading === "approved" ? "Approving…" : "Approve Refund"}
        </button>
        <button
          onClick={() => act("rejected")}
          disabled={loading !== null}
          className="flex-1 rounded-full bg-red-600 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {loading === "rejected" ? "Rejecting…" : "Reject"}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
