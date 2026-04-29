import { useState } from "react";
import { Alert, Switch, Text, View } from "react-native";
import Constants from "expo-constants";
import { SafeAreaView } from "react-native-safe-area-context";

import { ActionButton } from "@/components/ActionButton";
import { registerForPushNotificationsAsync, syncPhotographerPushToken } from "@/lib/notifications";
import { useAuthStore } from "@/store/useAuthStore";

function getVersionLabel() {
  return Constants.expoConfig?.version ?? "1.0.0";
}

export default function SettingsScreen() {
  const {
    user,
    signOut,
    notificationsEnabled,
    setNotificationsEnabled,
  } = useAuthStore((state) => ({
    user: state.user,
    signOut: state.signOut,
    notificationsEnabled: state.notificationsEnabled,
    setNotificationsEnabled: state.setNotificationsEnabled,
  }));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleNotificationToggle = async (value: boolean) => {
    const previousValue = notificationsEnabled;
    setBusy(true);
    setMessage(null);

    await setNotificationsEnabled(value);

    try {
      if (value) {
        const token = await registerForPushNotificationsAsync();

        if (token) {
          await syncPhotographerPushToken(token);
          setMessage("Push notifications are enabled on this device.");
        } else {
          setMessage("Notifications need a physical device and granted permission.");
        }
      } else {
        await syncPhotographerPushToken(null);
        setMessage("Push notifications are turned off for this device.");
      }
    } catch (toggleError) {
      await setNotificationsEnabled(previousValue);
      setMessage(toggleError instanceof Error ? toggleError.message : "Unable to update notifications.");
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (signOutError) {
      Alert.alert(
        "Sign out failed",
        signOutError instanceof Error ? signOutError.message : "Please try again."
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <View className="p-6">
        <Text className="text-xs font-semibold uppercase tracking-[2px] text-sky-300">Profile</Text>
        <Text className="mt-3 text-4xl font-semibold text-slate-50">Settings</Text>
        <Text className="mt-3 text-base leading-6 text-slate-400">
          Device preferences for the single House So Nice field photographer account.
        </Text>

        <View className="mt-8 rounded-[32px] border border-slate-800 bg-slate-900 p-6">
          <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">
            Photographer
          </Text>
          <Text className="mt-3 text-2xl font-semibold text-slate-50">House So Nice Photographer</Text>
          <Text className="mt-2 text-base text-slate-400">
            {user?.email || "photographer@housesonice.com"}
          </Text>
        </View>

        <View className="mt-5 rounded-[32px] border border-slate-800 bg-slate-900 p-6">
          <View className="flex-row items-center justify-between gap-4">
            <View className="flex-1">
              <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">
                Push notifications
              </Text>
              <Text className="mt-3 text-lg font-semibold text-slate-50">
                Receive new booking alerts
              </Text>
              <Text className="mt-2 text-sm leading-6 text-slate-400">
                New website bookings can send Expo push notifications straight to this phone.
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={(value) => void handleNotificationToggle(value)}
              disabled={busy}
              trackColor={{ false: "#334155", true: "#38bdf8" }}
              thumbColor={notificationsEnabled ? "#e0f2fe" : "#cbd5e1"}
            />
          </View>
          {message ? <Text className="mt-4 text-sm text-amber-200">{message}</Text> : null}
        </View>

        <View className="mt-5 rounded-[32px] border border-slate-800 bg-slate-900 p-6">
          <Text className="text-sm font-medium uppercase tracking-[1.5px] text-slate-500">App version</Text>
          <Text className="mt-3 text-lg font-semibold text-slate-50">{getVersionLabel()}</Text>
        </View>

        <View className="mt-8">
          <ActionButton
            label="Sign Out"
            onPress={() =>
              Alert.alert("Sign out", "Are you sure you want to sign out?", [
                { text: "Cancel", style: "cancel" },
                { text: "Sign out", style: "destructive", onPress: () => void handleSignOut() },
              ])
            }
            tone="secondary"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
