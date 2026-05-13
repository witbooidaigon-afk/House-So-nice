import { Pressable, Text, View } from "react-native";

import { formatDateTime, type BookingRecord } from "@/types/domain";

type BookingCardProps = {
  booking: BookingRecord;
  onPress: () => void;
};

export function BookingCard({ booking, onPress }: BookingCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className="mb-4 rounded-3xl border border-slate-800 bg-slate-900 px-5 py-5"
    >
      <Text className="text-xs font-semibold uppercase tracking-[1.5px] text-slate-500">
        {booking.property_type || "Property booking"}
      </Text>
      <Text className="mt-2 text-lg font-semibold text-slate-50">
        {booking.property_address || "Address pending"}
      </Text>
      <Text className="mt-2 text-sm text-slate-400">
        {booking.client_name || "Client"} • {booking.timing_preference || "Timing pending"}
      </Text>

      <View className="mt-4 flex-row items-center justify-between border-t border-slate-800 pt-4">
        <Text className="text-sm text-slate-400">{formatDateTime(booking.submitted_at, "Just now")}</Text>
        <View className="flex-row items-center gap-2">
          <View className="rounded-full bg-emerald-500/20 px-2.5 py-1">
            <Text className="text-xs font-semibold text-emerald-400">Paid</Text>
          </View>
          <Text className="text-sm font-medium text-sky-300">Review →</Text>
        </View>
      </View>
    </Pressable>
  );
}
