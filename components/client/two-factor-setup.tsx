"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

type Status = "loading" | "disabled" | "enabled";
type EnrollStep = "idle" | "scan" | "confirm";
type TotpFactor = {
  id: string;
  status: string;
};

export function TwoFactorSetup() {
  const supabase = createSupabaseBrowserClient();

  const [status, setStatus] = useState<Status>("loading");
  const [enrolledFactorId, setEnrolledFactorId] = useState<string | null>(null);
  const [enrollStep, setEnrollStep] = useState<EnrollStep>("idle");
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(async () => {
    const { data } = await supabase.auth.mfa.listFactors();
    const verified = data?.totp?.find((factor: TotpFactor) => factor.status === "verified");

    if (verified) {
      setStatus("enabled");
      setEnrolledFactorId(verified.id);
      return;
    }

    setStatus("disabled");
  }, [supabase]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadStatus();
  }, [loadStatus]);

  const handleEnable = async () => {
    setLoading(true);
    setError(null);

    const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: "totp" });
    if (enrollError || !data) {
      setError(enrollError?.message ?? "Setup failed. Try again.");
      setLoading(false);
      return;
    }

    setPendingFactorId(data.id);
    setQrSvg(data.totp.qr_code);
    setSecret(data.totp.secret);

    const { data: challenge } = await supabase.auth.mfa.challenge({ factorId: data.id });
    if (challenge) {
      setChallengeId(challenge.id);
    }

    setEnrollStep("scan");
    setLoading(false);
  };

  const handleConfirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!pendingFactorId || !challengeId) {
      return;
    }

    setLoading(true);
    setError(null);

    const { error: verifyError } = await supabase.auth.mfa.verify({
      factorId: pendingFactorId,
      challengeId,
      code,
    });

    if (verifyError) {
      setError("Incorrect code. Try again.");
      setLoading(false);
      return;
    }

    setStatus("enabled");
    setEnrolledFactorId(pendingFactorId);
    setEnrollStep("idle");
    setCode("");
    setQrSvg(null);
    setSecret(null);
    setPendingFactorId(null);
    setChallengeId(null);
    setMessage("Two-factor authentication is now active.");
    setLoading(false);
  };

  const handleDisable = async () => {
    if (!enrolledFactorId) {
      return;
    }

    setLoading(true);
    setError(null);

    const { error: unenrollError } = await supabase.auth.mfa.unenroll({
      factorId: enrolledFactorId,
    });

    if (unenrollError) {
      setError(unenrollError.message);
      setLoading(false);
      return;
    }

    setStatus("disabled");
    setEnrolledFactorId(null);
    setMessage("Two-factor authentication has been disabled.");
    setLoading(false);
  };

  const cancelEnroll = () => {
    if (pendingFactorId) {
      void supabase.auth.mfa.unenroll({ factorId: pendingFactorId });
    }

    setEnrollStep("idle");
    setCode("");
    setError(null);
    setPendingFactorId(null);
    setChallengeId(null);
    setQrSvg(null);
    setSecret(null);
  };

  if (status === "loading") {
    return <p className="text-sm text-on-surface-variant">Loading...</p>;
  }

  return (
    <div>
      {message && (
        <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {status === "enabled" && enrollStep === "idle" && (
        <div className="flex items-center justify-between rounded-xl border border-outline bg-surface-container p-4">
          <div>
            <p className="text-sm font-bold text-on-surface">2FA is active</p>
            <p className="text-xs text-on-surface-variant">
              Your account is protected with an authenticator app.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDisable}
            disabled={loading}
            className="rounded-full border border-red-200 px-4 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            {loading ? "Disabling..." : "Disable"}
          </button>
        </div>
      )}

      {status === "disabled" && enrollStep === "idle" && (
        <button
          type="button"
          onClick={handleEnable}
          disabled={loading}
          className="rounded-full border border-outline px-6 py-2.5 text-sm font-bold text-on-surface transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
        >
          {loading ? "Setting up..." : "Enable two-factor authentication"}
        </button>
      )}

      {enrollStep === "scan" && qrSvg && (
        <div className="flex flex-col gap-5">
          <p className="text-sm text-on-surface-variant">
            Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.).
          </p>
          <div className="flex justify-center">
            <div
              className="rounded-xl border border-outline p-3"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          </div>
          {secret && (
            <div className="rounded-xl border border-outline bg-surface-container p-3 text-center">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                Can&apos;t scan? Enter this key manually
              </p>
              <p className="break-all font-mono text-sm tracking-wider text-on-surface">
                {secret}
              </p>
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setEnrollStep("confirm")}
              className="rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary"
            >
              I&apos;ve scanned it -&gt;
            </button>
            <button
              type="button"
              onClick={cancelEnroll}
              className="text-sm text-on-surface-variant transition-colors hover:text-on-surface"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {enrollStep === "confirm" && (
        <div className="flex flex-col gap-5">
          <p className="text-sm text-on-surface-variant">
            Enter the 6-digit code from your authenticator app to confirm setup.
          </p>
          <form onSubmit={handleConfirm} className="flex flex-col gap-4">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
              autoComplete="one-time-code"
              className="w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-center text-xl tracking-[0.4em] text-on-surface outline-none focus:border-primary transition-colors"
            />
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary transition-opacity disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Confirm & enable"}
              </button>
              <button
                type="button"
                onClick={() => setEnrollStep("scan")}
                className="text-sm text-on-surface-variant transition-colors hover:text-on-surface"
              >
                {"<- Back"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
