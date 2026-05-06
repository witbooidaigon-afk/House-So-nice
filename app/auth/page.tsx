import { Suspense } from "react";

import { createSupabaseServerClient } from "@/lib/supabase";
import { ACTIVE_TRACKING_STATUSES } from "@/lib/tracking";
import { AuthPanel } from "@/components/auth/auth-panel";
import { Footer } from "@/components/site/footer";

export default async function AuthPage() {
  const supabase = createSupabaseServerClient();
  const { count } = await supabase
    .from("shoots")
    .select("*", { count: "exact", head: true })
    .in("status", ACTIVE_TRACKING_STATUSES);

  return (
    <>
      <Suspense>
        <AuthPanel activeShootsCount={count ?? 0} />
      </Suspense>
      <Footer minimal />
    </>
  );
}
