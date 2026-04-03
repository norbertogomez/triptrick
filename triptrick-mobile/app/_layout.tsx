import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";

import { useNotificationsBootstrap } from "@/hooks/useNotifications";
import { colors } from "@/constants/theme";

function AppBootstrap() {
  useNotificationsBootstrap();
  return null;
}

export default function RootLayout() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <AppBootstrap />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: colors.background
          },
          headerTintColor: colors.text,
          contentStyle: {
            backgroundColor: colors.background
          }
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="deals/[id]" options={{ title: "Deal detail" }} />
      </Stack>
    </QueryClientProvider>
  );
}
