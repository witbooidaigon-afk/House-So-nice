import { imageLibrary } from "@/data/site";
import { DashboardLiveData } from "@/components/dashboard/dashboard-live-data";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Container } from "@/components/ui/container";
import { createSupabaseServerClient } from "@/lib/supabase";
import {
  ACTIVE_TRACKING_STATUSES,
  toRecentCompletionCard,
  toTrackingCard,
  type TrackingShoot,
} from "@/lib/tracking";

export const dynamic = "force-dynamic";

async function getTrackingContent() {
  try {
    const supabase = createSupabaseServerClient();
    const [activeResponse, completionResponse] = await Promise.all([
      supabase
        .from("shoots")
        .select("*")
        .in("status", ACTIVE_TRACKING_STATUSES)
        .order("updated_at", { ascending: false }),
      supabase
        .from("shoots")
        .select("*")
        .eq("status", "delivered")
        .order("updated_at", { ascending: false })
        .limit(4),
    ]);

    return {
      activeShoots: ((activeResponse.data ?? []) as TrackingShoot[]).map((shoot) =>
        toTrackingCard(shoot, imageLibrary.hero)
      ),
      recentCompletions: ((completionResponse.data ?? []) as TrackingShoot[]).map((shoot) =>
        toRecentCompletionCard(shoot, imageLibrary.kitchen)
      ),
    };
  } catch {
    return {
      activeShoots: [],
      recentCompletions: [],
    };
  }
}

export default async function TrackingPage() {
  const { activeShoots, recentCompletions } = await getTrackingContent();

  return (
    <>
      <Header mode="inner" />
      <main className="min-h-screen pb-24 pt-32">
        <Container>
          <DashboardLiveData
            initialActiveShoots={activeShoots}
            initialRecentCompletions={recentCompletions}
            activeFallbackImage={imageLibrary.hero}
            completionFallbackImage={imageLibrary.kitchen}
          />
        </Container>
      </main>
      <Footer />
    </>
  );
}
