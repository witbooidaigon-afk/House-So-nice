"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import {
  getBrowserSiteOrigin,
  getClientAuthCallbackUrl,
  getClientPasswordRecoveryUrl,
} from "@/lib/site-url";

type Tab = "login" | "signup" | "forgot";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden>
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function ClientAuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/client/dashboard";
  const requestedTab = searchParams.get("tab") === "signup" ? "signup" : "login";
  const urlError = searchParams.get("error");

  const [tab, setTab] = useState<Tab>(requestedTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(urlError);
  const [message, setMessage] = useState<string | null>(null);
  const [showResend, setShowResend] = useState(false);

  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    void (async () => {
      const sessionResult = await supabase.auth.getSession();
      if (sessionResult.data.session) {
        router.replace(next);
      }
    })();
  }, [next, router, supabase.auth]);

  useEffect(() => {
    setTab(requestedTab);
  }, [requestedTab]);

  function switchTab(nextTab: "login" | "signup") {
    setError(null);
    setMessage(null);
    setShowResend(false);
    setTab(nextTab);
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setShowResend(false);
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      if (authError.message === "Email not confirmed") {
        setError(
          "Your email address hasn't been confirmed yet. Check your inbox for the confirmation link, or request a new one below."
        );
        setShowResend(true);
      } else {
        setError(authError.message);
      }
      setLoading(false);
      return;
    }

    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      router.push(`/client/auth/verify?next=${encodeURIComponent(next)}`);
      return;
    }

    router.push(next);
    router.refresh();
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const siteOrigin = getBrowserSiteOrigin();
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: getClientAuthCallbackUrl(siteOrigin),
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push(next);
      router.refresh();
      return;
    }

    setMessage(
      "Account created. Check your email and click the confirmation link, then come back and log in."
    );
    setTab("login");
    setLoading(false);
  };

  const handleResend = async () => {
    setLoading(true);

    const siteOrigin = getBrowserSiteOrigin();
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email,
      options: {
        emailRedirectTo: getClientAuthCallbackUrl(siteOrigin),
      },
    });

    if (resendError) {
      setError(resendError.message);
    } else {
      setShowResend(false);
      setError(null);
      setMessage("Confirmation email resent - check your inbox.");
    }

    setLoading(false);
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const siteOrigin = getBrowserSiteOrigin();
    const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getClientPasswordRecoveryUrl(siteOrigin),
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setMessage("Password reset link sent - check your email.");
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    const siteOrigin = getBrowserSiteOrigin();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: getClientAuthCallbackUrl(siteOrigin) },
    });
  };

  const handleMagicLink = async () => {
    if (!email) {
      setError("Enter your email address first.");
      return;
    }

    setError(null);
    setLoading(true);

    const siteOrigin = getBrowserSiteOrigin();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: getClientAuthCallbackUrl(siteOrigin),
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setMessage("Magic link sent - check your email and click the link to log in.");
    setLoading(false);
  };

  const inputClass =
    "w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-sm text-on-surface outline-none focus:border-primary transition-colors";

  const heading =
    tab === "signup" ? "Create account" : tab === "forgot" ? "Reset password" : "Welcome back";

  const subheading =
    tab === "signup"
      ? "Create your client account first, then continue to booking."
      : tab === "forgot"
        ? "Enter your email and we'll send a reset link."
        : "Log in to manage your bookings and track payment updates.";

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-8">
      <div className="w-full max-w-sm">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          House So Nice
        </p>
        <h1 className="mb-8 text-3xl font-black tracking-tight text-on-surface">{heading}</h1>
        <p className="mb-6 text-sm text-on-surface-variant">{subheading}</p>

        {tab !== "forgot" && (
          <div className="mb-6 flex gap-4 border-b border-outline pb-4">
            <button
              onClick={() => switchTab("login")}
              className={`text-sm font-bold transition-colors ${
                tab === "login" ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Log in
            </button>
            <button
              onClick={() => switchTab("signup")}
              className={`text-sm font-bold transition-colors ${
                tab === "signup" ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              Sign up
            </button>
          </div>
        )}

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
        {showResend && (
          <div className="mb-4">
            <button
              type="button"
              onClick={handleResend}
              disabled={loading}
              className="w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-50"
            >
              {loading ? "Sending..." : "Resend confirmation email"}
            </button>
          </div>
        )}

        {tab !== "forgot" && (
          <>
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="mb-4 flex w-full items-center justify-center gap-3 rounded-full border border-outline bg-surface-container py-3 text-sm font-bold text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <GoogleIcon />
              Continue with Google
            </button>
            <div className="mb-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-outline" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                or
              </span>
              <div className="h-px flex-1 bg-outline" />
            </div>
          </>
        )}

        {tab === "forgot" ? (
          <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-primary py-3 text-sm font-bold text-on-primary transition-opacity disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
            <button
              type="button"
              onClick={() => switchTab("login")}
              className="text-center text-xs text-on-surface-variant transition-colors hover:text-on-surface"
            >
              {"<- Back to log in"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={tab === "login" ? handleLogin : handleSignup}
            className="flex flex-col gap-4"
          >
            {tab === "signup" && (
              <input
                type="text"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className={inputClass}
              />
            )}
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={inputClass}
            />
            {tab === "login" && (
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className={inputClass}
              />
            )}
            {tab === "signup" && (
              <input
                type="password"
                placeholder="Password (min. 8 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className={inputClass}
              />
            )}
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-primary py-3 text-sm font-bold text-on-primary transition-opacity disabled:opacity-50"
            >
              {loading ? "Please wait..." : tab === "login" ? "Log in" : "Create account"}
            </button>

            {tab === "login" && (
              <>
                <button
                  type="button"
                  onClick={handleMagicLink}
                  disabled={loading}
                  className="rounded-full border border-outline py-3 text-sm font-bold text-on-surface transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  Send magic link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMessage(null);
                    setShowResend(false);
                    setTab("forgot");
                  }}
                  className="text-center text-xs text-on-surface-variant transition-colors hover:text-on-surface"
                >
                  Forgot password?
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </main>
  );
}

export default function ClientAuthPage() {
  return (
    <Suspense>
      <ClientAuthForm />
    </Suspense>
  );
}
