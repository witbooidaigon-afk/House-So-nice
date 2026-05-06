"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

function ResetPasswordForm() {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        router.replace("/client/auth?error=Reset+link+is+invalid+or+has+expired.");
      } else {
        setReady(true);
      }
    })();
  }, [router, supabase]);

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    setError(null);

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setLoading(false);
    } else {
      router.push("/client/dashboard");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-sm text-on-surface outline-none focus:border-primary transition-colors";

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface p-8">
        <p className="text-sm text-on-surface-variant">Verifying reset link…</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-8">
      <div className="w-full max-w-sm">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          House So Nice
        </p>
        <h1 className="mb-8 text-3xl font-black tracking-tight text-on-surface">
          Set new password
        </h1>
        <p className="mb-6 text-sm text-on-surface-variant">
          Choose a new password for your account.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleReset} className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="New password (min. 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className={inputClass}
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-primary py-3 text-sm font-bold text-on-primary transition-opacity disabled:opacity-50"
          >
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
