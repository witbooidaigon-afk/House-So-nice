"use client";

import { useState } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { getBrowserSiteOrigin, getClientPasswordRecoveryUrl } from "@/lib/site-url";

export function ChangePasswordButton({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const siteOrigin = getBrowserSiteOrigin();

    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getClientPasswordRecoveryUrl(siteOrigin),
    });

    setSent(true);
    setLoading(false);
  };

  if (sent) {
    return <span className="text-xs text-green-600">Reset link sent - check your email.</span>;
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className="text-xs text-on-surface-variant hover:text-on-surface transition-colors disabled:opacity-50"
    >
      {loading ? "Sending..." : "Change password"}
    </button>
  );
}
