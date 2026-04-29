import { Pressable, Text, View } from "react-native";

import { StatusBadge } from "@/components/StatusBadge";
import { formatTime, type ShootRecord } from "@/types/domain";

type ShootCardProps = {
  shoot: ShootRecord;
  onPress: () => void;
};

export function ShootCard({ shoot, onPress }: ShootCardProps) {
  return (
    <Pressable
      onPress={onPress}
      className="mb-4 rounded-3xl border border-slate-800 bg-slate-900 px-5 py-5"
    >
      <View className="mb-4 flex-row items-start justify-between gap-4">
        <View className="flex-1">
          <Text className="text-xs font-semibold uppercase tracking-[1.5px] text-slate-500">
            {shoot.location_suburb || "Knysna area"}
          </Text>
          <Text className="mt-2 text-lg font-semibold text-slate-50">{shoot.property_address}</Text>
          <Text className="mt-2 text-sm text-slate-400">
            {shoot.client_name || "Client details added in shoot record"}
          </Text>
        </View>
        <StatusBadge status={shoot.status} />
      </View>

      <View className="flex-row items-center justify-between border-t border-slate-800 pt-4">
        <Text className="text-sm text-slate-400">{formatTime(shoot.scheduled_for)}</Text>
        <Text className="text-sm font-medium text-sky-300">Open details</Text>
      </View>
    </Pressable>
  );
}
