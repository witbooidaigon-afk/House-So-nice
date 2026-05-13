"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { ClientNav } from "@/components/client/client-nav";
import { DeleteAccountButton } from "@/components/client/delete-account-button";
import { TwoFactorSetup } from "@/components/client/two-factor-setup";

type Props = {
  userId: string;
  email: string;
  fullName: string;
  phone: string;
};

export function ProfileForm({ userId, email, fullName: initialName, phone: initialPhone }: Props) {
  const [fullName, setFullName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ full_name: fullName, phone })
      .eq("id", userId);

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage("Profile updated.");
    }
    setLoading(false);
  };

  const inputClass =
    "w-full rounded-xl border border-outline bg-surface-container px-4 py-3 text-sm text-on-surface outline-none focus:border-primary transition-colors";

  return (
    <>
      <ClientNav backHref="/client/dashboard" backLabel="Dashboard" />
      <main className="min-h-screen bg-surface pb-24 pt-24">
      <div className="mx-auto max-w-lg px-6">
        <header className="mb-10">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
            My Account
          </p>
          <h1 className="text-4xl font-black tracking-tight text-on-surface">Profile</h1>
          <p className="mt-2 text-sm text-on-surface-variant">{email}</p>
        </header>

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
              Full name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
              Phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+27 82 123 4567"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
              Email address
            </label>
            <input
              type="email"
              value={email}
              disabled
              className={`${inputClass} cursor-not-allowed opacity-50`}
            />
            <p className="mt-1 text-[10px] text-on-surface-variant">
              Email cannot be changed here. Contact support if needed.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-full bg-primary px-8 py-3 text-sm font-bold text-on-primary transition-opacity disabled:opacity-50"
            >
              {loading ? "Saving…" : "Save changes"}
            </button>
            <Link
              href="/client/dashboard"
              className="text-sm font-bold text-on-surface-variant transition-colors hover:text-on-surface"
            >
              ← Back to dashboard
            </Link>
          </div>
        </form>

        <div className="mt-12 border-t border-outline pt-10">
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">
            Security
          </p>
          <p className="mb-5 text-sm text-on-surface-variant">
            Add a second layer of protection to your account.
          </p>
          <TwoFactorSetup />
        </div>

        <div className="mt-10 border-t border-outline pt-10">
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant">
            Danger zone
          </p>
          <p className="mb-4 text-sm text-on-surface-variant">
            Permanently delete your account and all associated data.
          </p>
          <DeleteAccountButton />
        </div>
      </div>
    </main>
    </>
  );
}
