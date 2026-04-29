import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { ShootCard } from "@/components/ShootCard";
import { formatDateTime, type ShootRecord } from "@/types/domain";
import { useShootStore } from "@/store/useShootStore";

function todayLabel() {
  return new Intl.DateTimeFormat("en-ZA", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

export default function DashboardScreen() {
  const router = useRouter();
  const { shoots, bookings, isShootsLoading, fetchTodayShoots, fetchPendingBookings } = useShootStore((state) => ({
    shoots: state.shoots,
    bookings: state.bookings,
    isShootsLoading: state.isShootsLoading,
    fetchTodayShoots: state.fetchTodayShoots,
    fetchPendingBookings: state.fetchPendingBookings,
  }));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshDashboard = useCallback(async () => {
    setError(null);
    setRefreshing(true);

    try {
      await Promise.all([fetchTodayShoots(), fetchPendingBookings()]);
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : "Unable to refresh the dashboard.");
    } finally {
      setRefreshing(false);
    }
  }, [fetchPendingBookings, fetchTodayShoots]);

  useFocusEffect(
    useCallback(() => {
      void refreshDashboard();
    }, [refreshDashboard])
  );

  const renderShoot = ({ item }: { item: ShootRecord }) => (
    <ShootCard shoot={item} onPress={() => router.push(`/shoot/${item.id}`)} />
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <FlatList
        data={shoots}
        keyExtractor={(item) => item.id}
        renderItem={renderShoot}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refreshDashboard()} tintColor="#38bdf8" />}
        contentContainerStyle={{ padding: 24, paddingBottom: 140, flexGrow: 1 }}
        ListHeaderComponent={
          <View className="mb-6">
            <View className="flex-row items-start justify-between gap-4">
              <View className="flex-1">
                <Text className="text-xs font-semibold uppercase tracking-[2px] text-sky-300">Today</Text>
                <Text className="mt-3 text-4xl font-semibold text-slate-50">Shoot dashboard</Text>
                <Text className="mt-2 text-base text-slate-400">{todayLabel()}</Text>
              </View>

              <Pressable
                onPress={() => router.push("/(tabs)/bookings")}
                className="rounded-full border border-slate-700 bg-slate-900 px-4 py-3"
              >
                <Text className="text-xs font-semibold uppercase tracking-[1.5px] text-slate-200">
                  {bookings.length} pending
                </Text>
              </Pressable>
            </View>

            <View className="mt-6 rounded-[28px] border border-slate-800 bg-slate-900 p-5">
              <Text className="text-sm font-medium text-slate-200">
                Live updates from this app push to the House So Nice tracking portal in 1-2 seconds.
              </Text>
              <Text className="mt-2 text-sm leading-6 text-slate-400">
                {shoots.length > 0
                  ? `Next shoot: ${shoots[0].property_address} at ${formatDateTime(shoots[0].scheduled_for)}`
                  : "No shoots scheduled yet for today. Use New Shoot for walk-ins or review new bookings."}
              </Text>
            </View>

            {error ? <Text className="mt-4 text-sm text-rose-300">{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          isShootsLoading ? (
            <View className="flex-1 items-center justify-center py-16">
              <ActivityIndicator color="#38bdf8" />
            </View>
          ) : (
            <View className="flex-1 items-center justify-center rounded-[32px] border border-dashed border-slate-800 bg-slate-900 px-8 py-16">
              <Ionicons name="camera-outline" size={36} color="#38bdf8" />
              <Text className="mt-5 text-2xl font-semibold text-slate-50">No shoots scheduled today</Text>
              <Text className="mt-3 text-center text-base leading-6 text-slate-400">
                The dashboard is idle right now. Pull to refresh, create a new walk-in shoot, or
                review pending bookings.
              </Text>
            </View>
          )
        }
      />

      <Pressable
        onPress={() => router.push("/shoot/new")}
        className="absolute bottom-8 right-6 flex-row items-center rounded-full bg-sky-500 px-5 py-4 shadow-lg"
      >
        <Ionicons name="add" size={20} color="#020617" />
        <Text className="ml-2 text-sm font-semibold text-slate-950">New Shoot</Text>
      </Pressable>
    </SafeAreaView>
  );
}
