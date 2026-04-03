import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { Preferences } from "@/services/types";

type TelegramConnection = {
  chatId: string;
  username?: string | null;
  paused: boolean;
} | null;

type AuthStore = {
  token: string | null;
  user: {
    id: string;
    email: string;
    name?: string | null;
  } | null;
  preferences: Preferences | null;
  expoPushToken: string | null;
  telegramConnection: TelegramConnection;
  setSession: (payload: {
    token: string;
    user: {
      id: string;
      email: string;
      name?: string | null;
      preferences?: Preferences | null;
      telegramConnection?: TelegramConnection;
    };
  }) => void;
  updatePreferences: (payload: {
    preferences: Preferences;
    expoPushToken: string | null;
    telegramConnection: TelegramConnection;
  }) => void;
  clearSession: () => void;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      preferences: null,
      expoPushToken: null,
      telegramConnection: null,
      setSession: ({ token, user }) =>
        set({
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name
          },
          preferences: user.preferences ?? null,
          telegramConnection: user.telegramConnection ?? null
        }),
      updatePreferences: ({ preferences, expoPushToken, telegramConnection }) =>
        set({
          preferences,
          expoPushToken,
          telegramConnection
        }),
      clearSession: () =>
        set({
          token: null,
          user: null,
          preferences: null,
          expoPushToken: null,
          telegramConnection: null
        })
    }),
    {
      name: "triptrick-auth-store",
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);
