import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { ActionButton } from "@/components/ActionButton";
import { formatDateTime } from "@/types/domain";
import { useShootStore } from "@/store/useShootStore";

export default function BookingDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const booking = useShootStore((state) => state.bookings.find((item) => item.id === id));
  const { fetchPendingBookings, createShootFromBooking, dismissBooking } = useShootStore((state) => ({
    fetchPendingBookings: state.fetchPendingBookings,
    createShootFromBooking: state.createShootFromBooking,
    dismissBooking: state.dismissBooking,
  }));
  const [loading, setLoading] = useState(!booking);
  const [creating, setCreating] = useState(false);
  const [dismissing, setDismissing] = useState(false);

  const loadBooking = useCallback(async () => {
    if (booking) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await fetchPendingBookings();
    } catch (error) {
      Alert.alert("Unable to load booking", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }, [booking, fetchPendingBookings]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950">
        <ActivityIndicator color="#38bdf8" />
      </View>
    );
  }

  if (!booking) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-950 px-8">
        <Text className="text-2xl font-semibold text-slate-50">Booking not found</Text>
        <Text className="mt-3 text-center text-base leading-6 text-slate-400">
          This booking may already have been reviewed from another device or browser session.
        </Text>
      </View>
    );
  }

  const handleCreateShoot = async () => {
    setCreating(true);

    try {
      const shoot = await createShootFromBooking(booking);
      router.replace(`/shoot/${shoot.id}`);
    } catch (error) {
      Alert.alert("Unable to create shoot", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleDismiss = async () => {
    setDismissing(true);

    try {
      await dismissBooking(booking.id);
      router.back();
    } catch (error) {
      Alert.alert("Unable to dismiss booking", error instanceof Error ? error.message : "Please try again.");
    } finally {
      setDismissing(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-slate-950" contentContainerStyle={{ padding: 24, paddingBottom: 120 }}>
      <Text className="text-xs font-semibold uppercase tracking-[2px] text-sky-300">Website booking</Text>
      <Text className="mt-3 text-3xl font-semibold text-slate-50">
        {booking.property_address || "Address pending"}
      </Text>
      <Text className="mt-3 text-base leading-6 text-slate-400">
        Submitted {formatDateTime(booking.submitted_at, "recently")} by {booking.client_name || "Unknown client"}.
      </Text>

      <View className="mt-8 gap-4">
        <View className="rounded-[28px] border border-slate-800 bg-slate-900 p-5">
          <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">Shoot summary</Text>
          <Text className="mt-4 text-sm text-slate-300">Property type: {booking.property_type || "Not specified"}</Text>
          <Text className="mt-2 text-sm text-slate-300">
            Timing preference: {booking.timing_preference || "Not specified"}
          </Text>
          <Text className="mt-2 text-sm text-slate-300">Client email: {booking.client_email || "Not supplied"}</Text>
        </View>

        <View className="rounded-[28px] border border-slate-800 bg-slate-900 p-5">
          <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">Add-ons requested</Text>
          {booking.add_ons && booking.add_ons.length > 0 ? (
            <View className="mt-4 flex-row flex-wrap gap-2">
              {booking.add_ons.map((item) => (
                <View key={item} className="rounded-full border border-slate-700 bg-slate-950 px-3 py-2">
                  <Text className="text-sm text-slate-200">{item}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text className="mt-4 text-sm text-slate-400">No add-ons were selected for this booking.</Text>
          )}
        </View>

        <View className="rounded-[28px] border border-slate-800 bg-slate-900 p-5">
          <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">Notes</Text>
          <Text className="mt-4 text-sm leading-6 text-slate-300">
            {booking.notes || "No extra notes were included with this submission."}
          </Text>
        </View>
      </View>

      <View className="mt-8 gap-3">
        <ActionButton
          label="Create Shoot"
          onPress={handleCreateShoot}
          loading={creating}
          disabled={dismissing}
        />
        <ActionButton
          label="Dismiss"
          onPress={handleDismiss}
          loading={dismissing}
          disabled={creating}
          tone="secondary"
        />
      </View>
    </ScrollView>
  );
}
