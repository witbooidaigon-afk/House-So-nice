export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/client/profile-form";
import { createSupabaseAdminClient, createSupabaseSSRClient } from "@/lib/supabase";

export default async function ProfilePage() {
  const ssrClient = await createSupabaseSSRClient();
  const {
    data: { user },
  } = await ssrClient.auth.getUser();

  if (!user) redirect("/client/auth");

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name, phone")
    .eq("id", user.id)
    .single();

  return (
    <ProfileForm
      userId={user.id}
      email={user.email ?? ""}
      fullName={profile?.full_name ?? ""}
      phone={profile?.phone ?? ""}
    />
  );
}
