import { useEffect } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

import { useAuthStore } from "@/store/auth-store";
import { useUpdatePreferences } from "@/hooks/usePreferences";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

async function registerForPushNotifications() {
  const permissions = await Notifications.getPermissionsAsync();
  let finalStatus = permissions.status;

  if (finalStatus !== "granted") {
    const request = await Notifications.requestPermissionsAsync();
    finalStatus = request.status;
  }

  if (finalStatus !== "granted") {
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT
    });
  }

  const token = await Notifications.getExpoPushTokenAsync();
  return token.data;
}

export function useNotificationsBootstrap() {
  const authToken = useAuthStore((state) => state.token);
  const savedExpoToken = useAuthStore((state) => state.expoPushToken);
  const updatePreferences = useUpdatePreferences();

  useEffect(() => {
    if (!authToken) {
      return;
    }

    let cancelled = false;

    void registerForPushNotifications().then((pushToken) => {
      if (!pushToken || cancelled || pushToken === savedExpoToken) {
        return;
      }

      updatePreferences.mutate({
        expoPushToken: pushToken,
        pushEnabled: true
      });
    });

    return () => {
      cancelled = true;
    };
  }, [authToken, savedExpoToken, updatePreferences]);
}
