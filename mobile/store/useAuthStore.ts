import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session, User } from "@supabase/supabase-js";
import { create } from "zustand";

import { stopLocationBroadcast } from "@/lib/location";
import { supabase } from "@/lib/supabase";

const NOTIFICATION_PREFERENCE_KEY = "house-so-nice:notifications-enabled";

let authListenerBound = false;

type AuthState = {
  session: Session | null;
  user: User | null;
  initialized: boolean;
  isAuthenticating: boolean;
  notificationsEnabled: boolean;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  initialized: false,
  isAuthenticating: false,
  notificationsEnabled: true,

  async initialize() {
    if (get().initialized) {
      return;
    }

    const storedPreference = await AsyncStorage.getItem(NOTIFICATION_PREFERENCE_KEY);

    if (storedPreference !== null) {
      set({ notificationsEnabled: storedPreference === "true" });
    }

    const { data, error } = await supabase.auth.getSession();

    if (error) {
      console.warn("Auth session restore failed:", error.message);
    }

    set({
      session: error ? null : data.session,
      user: error ? null : (data.session?.user ?? null),
      initialized: true,
    });

    if (!authListenerBound) {
      supabase.auth.onAuthStateChange((_event, session) => {
        set({
          session,
          user: session?.user ?? null,
          initialized: true,
          isAuthenticating: false,
        });
      });

      authListenerBound = true;
    }
  },

  async signIn(email, password) {
    set({ isAuthenticating: true });

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      set({ isAuthenticating: false });
      throw error;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (profile?.role !== "photographer") {
      await supabase.auth.signOut();
      set({ isAuthenticating: false });
      throw new Error("This app is for photographers only.");
    }

    set({
      session: data.session,
      user: data.user,
      isAuthenticating: false,
    });
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }

    await stopLocationBroadcast();

    set({
      session: null,
      user: null,
    });
  },

  async setNotificationsEnabled(enabled) {
    await AsyncStorage.setItem(NOTIFICATION_PREFERENCE_KEY, String(enabled));
    set({ notificationsEnabled: enabled });
  },
}));
