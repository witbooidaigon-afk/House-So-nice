import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { BookingCard } from "@/components/BookingCard";
import { type BookingRecord } from "@/types/domain";
import { useShootStore } from "@/store/useShootStore";

export default function BookingsScreen() {
  const router = useRouter();
  const { bookings, isBookingsLoading, fetchPendingBookings } = useShootStore((state) => ({
    bookings: state.bookings,
    isBookingsLoading: state.isBookingsLoading,
    fetchPendingBookings: state.fetchPendingBookings,
  }));
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshBookings = useCallback(async () => {
    setError(null);
    setRefreshing(true);

    try {
      await fetchPendingBookings();
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : "Unable to load bookings.");
    } finally {
      setRefreshing(false);
    }
  }, [fetchPendingBookings]);

  useFocusEffect(
    useCallback(() => {
      void refreshBookings();
    }, [refreshBookings])
  );

  const renderBooking = ({ item }: { item: BookingRecord }) => (
    <BookingCard booking={item} onPress={() => router.push(`/booking/${item.id}`)} />
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        renderItem={renderBooking}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refreshBookings()} tintColor="#38bdf8" />}
        contentContainerStyle={{ padding: 24, paddingBottom: 120, flexGrow: 1 }}
        ListHeaderComponent={
          <View className="mb-6">
            <Text className="text-xs font-semibold uppercase tracking-[2px] text-sky-300">
              Incoming requests
            </Text>
            <Text className="mt-3 text-4xl font-semibold text-slate-50">Bookings</Text>
            <Text className="mt-3 text-base leading-6 text-slate-400">
              Review new website submissions and convert them into live shoots when you are ready.
            </Text>
            {error ? <Text className="mt-4 text-sm text-rose-300">{error}</Text> : null}
          </View>
        }
        ListEmptyComponent={
          isBookingsLoading ? (
            <View className="flex-1 items-center justify-center py-16">
              <ActivityIndicator color="#38bdf8" />
            </View>
          ) : (
            <View className="flex-1 items-center justify-center rounded-[32px] border border-dashed border-slate-800 bg-slate-900 px-8 py-16">
              <Ionicons name="checkmark-done-outline" size={40} color="#34d399" />
              <Text className="mt-5 text-2xl font-semibold text-slate-50">No new bookings</Text>
              <Text className="mt-3 text-center text-base leading-6 text-slate-400">
                The website inbox is clear right now. Any new booking will appear here and can also
                trigger a push alert.
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}
