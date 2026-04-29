import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";

import { ActionButton } from "@/components/ActionButton";
import { registerForPushNotificationsAsync, syncPhotographerPushToken } from "@/lib/notifications";
import { useAuthStore } from "@/store/useAuthStore";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to sign in right now.";
}

export default function LoginScreen() {
  const { signIn, isAuthenticating, notificationsEnabled } = useAuthStore((state) => ({
    signIn: state.signIn,
    isAuthenticating: state.isAuthenticating,
    notificationsEnabled: state.notificationsEnabled,
  }));
  const [email, setEmail] = useState("photographer@housesonice.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    setMessage(null);

    try {
      await signIn(email.trim(), password);

      if (notificationsEnabled) {
        try {
          const token = await registerForPushNotificationsAsync();

          if (token) {
            await syncPhotographerPushToken(token);
          } else {
            setMessage("Signed in. Push notifications need a real device and granted permission.");
          }
        } catch (notificationError) {
          setMessage(getErrorMessage(notificationError));
        }
      }

      router.replace("/(tabs)");
    } catch (loginError) {
      setError(getErrorMessage(loginError));
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-slate-950"
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}
      >
        <View className="rounded-[32px] border border-slate-800 bg-slate-900 p-6">
          <Text className="text-xs font-semibold uppercase tracking-[2px] text-sky-300">
            House So Nice
          </Text>
          <Text className="mt-4 text-4xl font-semibold text-slate-50">Photographer login</Text>
          <Text className="mt-3 text-base leading-6 text-slate-400">
            Sign in to accept shoots, update live status, and feed the website tracker in real
            time.
          </Text>

          <View className="mt-8 gap-4">
            <View>
              <Text className="mb-2 text-sm font-medium text-slate-300">Email</Text>
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                placeholder="photographer@housesonice.com"
                placeholderTextColor="#64748b"
                className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-4 text-base text-slate-50"
              />
            </View>

            <View>
              <Text className="mb-2 text-sm font-medium text-slate-300">Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Enter password"
                placeholderTextColor="#64748b"
                className="rounded-2xl border border-slate-700 bg-slate-950 px-4 py-4 text-base text-slate-50"
              />
            </View>
          </View>

          {error ? <Text className="mt-4 text-sm text-rose-300">{error}</Text> : null}
          {message ? <Text className="mt-4 text-sm text-amber-200">{message}</Text> : null}

          <View className="mt-8">
            <ActionButton
              label={isAuthenticating ? "Signing In..." : "Sign In"}
              onPress={handleLogin}
              loading={isAuthenticating}
              disabled={!email.trim() || !password.trim()}
            />
          </View>

          <View className="mt-6 flex-row items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950 px-4 py-4">
            <ActivityIndicator color="#38bdf8" />
            <Text className="flex-1 text-sm leading-5 text-slate-400">
              One photographer account only. Create that user in Supabase Auth and use those
              credentials here.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
