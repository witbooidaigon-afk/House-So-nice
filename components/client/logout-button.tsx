"use client";

import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/client/auth");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="text-xs text-on-surface-variant transition-colors hover:text-on-surface"
    >
      Log out
    </button>
  );
}
