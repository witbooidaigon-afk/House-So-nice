import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";

import { formatStatusLabel, type ShootStatus } from "@/types/domain";

type StatusBadgeProps = {
  status: ShootStatus;
};

const badgeClasses: Record<ShootStatus, string> = {
  pending: "border border-slate-700 bg-slate-900 text-slate-200",
  confirmed: "border border-sky-500/30 bg-sky-500/15 text-sky-200",
  travelling: "border border-amber-500/30 bg-amber-500/15 text-amber-200",
  on_site: "border border-amber-400/30 bg-amber-400/15 text-amber-100",
  shooting: "border border-emerald-500/30 bg-emerald-500/15 text-emerald-100",
  editing: "border border-violet-500/30 bg-violet-500/15 text-violet-100",
  delivered: "border border-emerald-500/30 bg-emerald-500/15 text-emerald-100",
  cancelled: "border border-rose-500/30 bg-rose-500/15 text-rose-100",
};

const dotClasses: Record<ShootStatus, string> = {
  pending: "bg-slate-400",
  confirmed: "bg-sky-300",
  travelling: "bg-amber-300",
  on_site: "bg-amber-200",
  shooting: "bg-emerald-300",
  editing: "bg-violet-300",
  delivered: "bg-emerald-300",
  cancelled: "bg-rose-300",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const pulse = useRef(new Animated.Value(0.75)).current;

  useEffect(() => {
    if (status !== "shooting") {
      pulse.setValue(1);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.75,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [pulse, status]);

  return (
    <View className={`flex-row items-center self-start rounded-full px-3 py-2 ${badgeClasses[status]}`}>
      {status === "shooting" ? (
        <Animated.View
          className={`mr-2 h-2.5 w-2.5 rounded-full ${dotClasses[status]}`}
          style={{ transform: [{ scale: pulse }], opacity: pulse }}
        />
      ) : (
        <View className={`mr-2 h-2.5 w-2.5 rounded-full ${dotClasses[status]}`} />
      )}
      <Text className="text-xs font-semibold uppercase tracking-[1.5px]">{formatStatusLabel(status)}</Text>
    </View>
  );
}
