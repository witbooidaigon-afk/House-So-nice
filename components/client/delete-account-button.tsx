"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export function DeleteAccountButton() {
  const router = useRouter();
  const [step, setStep] = useState<"idle" | "confirm">("idle");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setLoading(true);
    setError(null);

    const res = await fetch("/api/client/account", { method: "DELETE" });
    const body = await res.json();

    if (!res.ok) {
      setError(body.error ?? "Something went wrong. Try again.");
      setLoading(false);
      return;
    }

    // Sign out locally then go to home
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (step === "idle") {
    return (
      <button
        type="button"
        onClick={() => setStep("confirm")}
        className="text-xs font-bold text-red-500 transition-colors hover:text-red-700"
      >
        Delete account
      </button>
    );
  }

  return (
    <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6">
      <p className="mb-1 text-sm font-bold text-red-700">Delete your account?</p>
      <p className="mb-5 text-sm text-red-600">
        This permanently deletes your account and all your bookings. It cannot be undone.
      </p>

      {error && (
        <p className="mb-4 rounded-xl border border-red-300 bg-white p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="rounded-full bg-red-600 px-6 py-2.5 text-sm font-bold text-white transition-opacity hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Deleting…" : "Yes, delete my account"}
        </button>
        <button
          type="button"
          onClick={() => { setStep("idle"); setError(null); }}
          disabled={loading}
          className="text-sm font-bold text-on-surface-variant transition-colors hover:text-on-surface disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
