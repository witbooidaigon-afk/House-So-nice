import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";

import { supabase } from "@/lib/supabase";

const PLACEHOLDER_PROJECT_IDS = new Set(["YOUR_EAS_PROJECT_ID"]);

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowAlert: true,
    }),
  });
} catch {
  // Non-fatal — app continues without notification handling
}

function normalizeProjectId(value: string | null | undefined) {
  const trimmedValue = value?.trim();

  if (!trimmedValue || PLACEHOLDER_PROJECT_IDS.has(trimmedValue)) {
    return null;
  }

  return trimmedValue;
}

function getProjectId() {
  return (
    normalizeProjectId(process.env.EXPO_PUBLIC_EAS_PROJECT_ID) ??
    normalizeProjectId(Constants.easConfig?.projectId) ??
    normalizeProjectId(Constants.expoConfig?.extra?.eas?.projectId) ??
    null
  );
}

export async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) {
    return null;
  }

  const existingPermissions = await Notifications.getPermissionsAsync();
  let finalStatus = existingPermissions.status;

  if (finalStatus !== "granted") {
    const requestedPermissions = await Notifications.requestPermissionsAsync();
    finalStatus = requestedPermissions.status;
  }

  if (finalStatus !== "granted") {
    return null;
  }

  const projectId = getProjectId();

  if (!projectId) {
    console.warn("Push notifications: no project ID configured. Set EXPO_PUBLIC_EAS_PROJECT_ID.");
    return null;
  }

  const token = await Notifications.getExpoPushTokenAsync({ projectId });

  return token.data;
}

export async function syncPhotographerPushToken(token: string | null) {
  const { error } = await supabase.from("photographer_config").upsert({
    id: 1,
    push_token: token,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw error;
  }
}
