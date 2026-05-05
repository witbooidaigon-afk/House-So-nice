"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

type TotpFactor = {
  id: string;
  status: string;
};

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/client/dashboard";

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);

  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.auth.mfa.listFactors();
      const totp = data?.totp?.find((factor: TotpFactor) => factor.status === "verified");

      if (!totp) {
        router.replace(next);
        return;
      }

      setFactorId(totp.id);

      const { data: challenge } = await supabase.auth.mfa.challenge({ factorId: totp.id });
      if (challenge) {
        setChallengeId(challenge.id);
      }
    })();
  }, [next, router, supabase.auth.mfa]);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!factorId || !challengeId) {
      return;
    }

    setLoading(true);
    setError(null);

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId,
      challengeId,
      code,
    });

    if (verifyError) {
      setError("Invalid code. Try again.");
      setLoading(false);
      return;
    }

    router.push(next);
    router.refresh();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-8">
      <div className="w-full max-w-sm">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          House So Nice
        </p>
        <h1 className="mb-8 text-3xl font-black tracking-tight text-on-surface">
          Two-factor authentication
        </h1>
        <p className="mb-6 text-sm text-on-surface-variant">
          Open your authenticator app and enter the 6-digit code.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            required
            autoComplete="one-time-code"
            className="w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-center text-2xl tracking-[0.5em] text-on-surface outline-none focus:border-primary transition-colors"
          />
          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="rounded-full bg-primary py-3 text-sm font-bold text-on-primary transition-opacity disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  );
}
