import { redirect } from "next/navigation";

import { createSupabaseSSRClient } from "./supabase";

export async function requireClientAuth() {
  const supabase = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/client/auth");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "client") {
    redirect("/");
  }

  return { user, supabase };
}
