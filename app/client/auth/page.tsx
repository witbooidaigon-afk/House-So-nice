"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase";

function ClientAuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/client/dashboard";

  const [tab, setTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const supabase = createSupabaseBrowserClient();

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }
    router.push(next);
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    setMessage("Check your email to confirm your account, then log in below.");
    setTab("login");
    setLoading(false);
  };

  const inputClass =
    "w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-sm text-on-surface outline-none focus:border-primary transition-colors";

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-8">
      <div className="w-full max-w-sm">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
          House So Nice
        </p>
        <h1 className="mb-8 text-3xl font-black tracking-tight text-on-surface">
          {tab === "login" ? "Welcome back" : "Create account"}
        </h1>

        <div className="mb-6 flex gap-4 border-b border-outline pb-4">
          <button
            onClick={() => setTab("login")}
            className={`text-sm font-bold transition-colors ${
              tab === "login" ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Log in
          </button>
          <button
            onClick={() => setTab("signup")}
            className={`text-sm font-bold transition-colors ${
              tab === "signup" ? "text-primary" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            Sign up
          </button>
        </div>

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
          <input
            type="password"
            placeholder="Password (min. 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-primary py-3 text-sm font-bold text-on-primary transition-opacity disabled:opacity-50"
          >
            {loading
              ? "Please wait…"
              : tab === "login"
                ? "Log in"
                : "Create account"}
          </button>
        </form>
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
