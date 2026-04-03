import * as Linking from "expo-linking";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { Pill } from "@/components/pill";
import { Screen } from "@/components/screen";
import { SectionHeader } from "@/components/section-header";
import { colors, spacing } from "@/constants/theme";
import { useTelegramLink } from "@/hooks/useTelegramLink";
import { useAuthStore } from "@/store/auth-store";

export default function TelegramScreen() {
  const token = useAuthStore((state) => state.token);
  const telegramConnection = useAuthStore((state) => state.telegramConnection);
  const linkMutation = useTelegramLink();

  return (
    <Screen>
      <SectionHeader
        eyebrow="Telegram"
        title="Chat-based alerts"
        description="Generate a short code, send it to the bot with /start, and the backend will link your account."
      />

      {!token ? (
        <EmptyState
          title="Sign in first"
          description="Telegram linking is tied to your backend account, so you need an active session before generating a code."
        />
      ) : (
        <>
          {telegramConnection ? (
            <View style={styles.panel}>
              <Text style={styles.title}>Current connection</Text>
              <View style={styles.row}>
                <Pill label={telegramConnection.paused ? "Paused" : "Active"} tone={telegramConnection.paused ? "neutral" : "success"} />
                {telegramConnection.username ? (
                  <Text style={styles.meta}>@{telegramConnection.username}</Text>
                ) : null}
              </View>
              <Text style={styles.copy}>Chat ID: {telegramConnection.chatId}</Text>
            </View>
          ) : null}

          <View style={styles.panel}>
            <Text style={styles.title}>Linking flow</Text>
            <Text style={styles.copy}>1. Generate a code here.</Text>
            <Text style={styles.copy}>2. Open the bot in Telegram.</Text>
            <Text style={styles.copy}>3. Send the exact command with your code.</Text>
          </View>

          <Pressable style={styles.primaryButton} onPress={() => linkMutation.mutate()}>
            <Text style={styles.primaryButtonLabel}>
              {linkMutation.isPending ? "Generating..." : "Generate linking code"}
            </Text>
          </Pressable>

          {linkMutation.data ? (
            <View style={styles.panel}>
              <Text style={styles.code}>{linkMutation.data.code}</Text>
              <Text style={styles.copy}>Command: {linkMutation.data.command}</Text>
              <Text style={styles.copy}>
                Expires: {new Date(linkMutation.data.expiresAt).toLocaleString()}
              </Text>
              <Pressable
                style={styles.secondaryButton}
                onPress={() =>
                  void Linking.openURL(`https://t.me/${linkMutation.data?.botUsername}`)
                }
              >
                <Text style={styles.secondaryButtonLabel}>Open Telegram bot</Text>
              </Pressable>
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  row: {
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center"
  },
  meta: {
    color: colors.textMuted
  },
  copy: {
    color: colors.textMuted,
    lineHeight: 22
  },
  code: {
    color: colors.text,
    fontSize: 42,
    fontWeight: "900",
    letterSpacing: 3
  },
  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginBottom: spacing.md
  },
  primaryButtonLabel: {
    color: colors.surface,
    fontWeight: "800"
  },
  secondaryButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    paddingVertical: spacing.sm,
    alignItems: "center"
  },
  secondaryButtonLabel: {
    color: colors.text,
    fontWeight: "800"
  }
});
