import { ActivityIndicator, Pressable, Text } from "react-native";

type ActionButtonProps = {
  label: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  loading?: boolean;
  tone?: "primary" | "secondary" | "danger";
};

const toneClasses = {
  primary: "bg-sky-500",
  secondary: "bg-slate-800 border border-slate-700",
  danger: "bg-rose-500/90",
} as const;

export function ActionButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  tone = "primary",
}: ActionButtonProps) {
  return (
    <Pressable
      onPress={() => void onPress()}
      disabled={disabled || loading}
      className={`min-h-14 flex-row items-center justify-center rounded-2xl px-5 ${
        toneClasses[tone]
      } ${(disabled || loading) ? "opacity-60" : ""}`}
    >
      {loading ? <ActivityIndicator color="#f8fafc" /> : <Text className="text-sm font-semibold text-slate-50">{label}</Text>}
    </Pressable>
  );
}
