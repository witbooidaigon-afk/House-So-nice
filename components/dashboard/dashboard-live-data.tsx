"use client";

import { useEffect, useEffectEvent, useState, useTransition } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import {
  ACTIVE_TRACKING_STATUSES,
  type RecentCompletionCard,
  type TrackingCard,
  type TrackingShoot,
  toRecentCompletionCard,
  toTrackingCard,
} from "@/lib/tracking";

import { DashboardContent } from "@/components/dashboard/dashboard-content";

type DashboardLiveDataProps = {
  initialActiveShoots: TrackingCard[];
  initialRecentCompletions: RecentCompletionCard[];
  activeFallbackImage: string;
  completionFallbackImage: string;
};

export function DashboardLiveData({
  initialActiveShoots,
  initialRecentCompletions,
  activeFallbackImage,
  completionFallbackImage,
}: DashboardLiveDataProps) {
  const [activeShoots, setActiveShoots] = useState(initialActiveShoots);
  const [recentCompletions, setRecentCompletions] = useState(initialRecentCompletions);
  const [, startTransition] = useTransition();

  const refreshTrackingData = useEffectEvent(async () => {
    const supabase = createSupabaseBrowserClient();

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

    if (!activeResponse.error && activeResponse.data) {
      setActiveShoots(
        (activeResponse.data as TrackingShoot[]).map((shoot) =>
          toTrackingCard(shoot, activeFallbackImage)
        )
      );
    }

    if (!completionResponse.error && completionResponse.data) {
      setRecentCompletions(
        (completionResponse.data as TrackingShoot[]).map((shoot) =>
          toRecentCompletionCard(shoot, completionFallbackImage)
        )
      );
    }
  });

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("tracking-dashboard")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "shoots" },
        () => {
          startTransition(() => {
            void refreshTrackingData();
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refreshTrackingData]);

  return (
    <DashboardContent
      activeShoots={activeShoots}
      pastDeliveries={recentCompletions}
    />
  );
}
