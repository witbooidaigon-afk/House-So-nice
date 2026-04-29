import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";

import "@/lib/notifications";
import "../app.css";

import { useAuthStore } from "@/store/useAuthStore";

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [initError, setInitError] = useState<string | null>(null);
  const { initialized, session, initialize } = useAuthStore((state) => ({
    initialized: state.initialized,
    session: state.session,
    initialize: state.initialize,
  }));

  useEffect(() => {
    initialize().catch((error) => {
      setInitError(
        error instanceof Error ? error.message : "Failed to start. Please restart the app."
      );
    });
  }, [initialize]);

  useEffect(() => {
    if (!initialized) {
      return;
    }

    const inAuthGroup = segments[0] === "(auth)";

    if (!session && !inAuthGroup) {
      router.replace("/(auth)/login");
      return;
    }

    if (session && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [initialized, router, segments, session]);

  if (initError) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#020617", padding: 32 }}>
            <StatusBar style="light" />
            <Text style={{ color: "#f87171", fontSize: 16, textAlign: "center" }}>{initError}</Text>
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  if (!initialized) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <View className="flex-1 items-center justify-center bg-slate-950">
            <StatusBar style="light" />
            <ActivityIndicator color="#38bdf8" size="large" />
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: "#020617" },
            headerStyle: { backgroundColor: "#020617" },
            headerTintColor: "#f8fafc",
            headerShadowVisible: false,
            headerTitleStyle: {
              fontWeight: "600",
            },
          }}
        >
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="shoot/[id]" options={{ title: "Shoot Detail" }} />
          <Stack.Screen name="shoot/new" options={{ title: "New Shoot", presentation: "modal" }} />
          <Stack.Screen name="booking/[id]" options={{ title: "Booking Detail" }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
