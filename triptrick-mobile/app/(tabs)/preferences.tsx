import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";
import { SectionHeader } from "@/components/section-header";
import { SettingRow } from "@/components/setting-row";
import { colors, spacing } from "@/constants/theme";
import { usePreferences, useUpdatePreferences } from "@/hooks/usePreferences";
import { useAuthStore } from "@/store/auth-store";

export default function PreferencesScreen() {
  const token = useAuthStore((state) => state.token);
  const preferencesQuery = usePreferences();
  const updatePreferences = useUpdatePreferences();
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    if (preferencesQuery.data?.preferences.maxPrice) {
      setMaxPrice(String(preferencesQuery.data.preferences.maxPrice));
    }
  }, [preferencesQuery.data?.preferences.maxPrice]);

  if (!token) {
    return (
      <Screen>
        <SectionHeader
          eyebrow="Preferences"
          title="Sign in to personalize alerts"
          description="Preferences sync to the backend and control Telegram and push notifications."
        />
        <EmptyState
          title="No session"
          description="Use the Profile tab to create an account or sign in before editing preferences."
        />
      </Screen>
    );
  }

  if (preferencesQuery.isLoading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.accent} />
      </Screen>
    );
  }

  if (preferencesQuery.isError || !preferencesQuery.data) {
    return (
      <Screen>
        <EmptyState
          title="Preferences unavailable"
          description={preferencesQuery.error instanceof Error ? preferencesQuery.error.message : "Unable to load preferences."}
        />
      </Screen>
    );
  }

  const preferences = preferencesQuery.data.preferences;

  return (
    <Screen>
      <SectionHeader
        eyebrow="Preferences"
        title="Alert rules"
        description="Tune what gets surfaced to you and keep the feed strict enough to stay useful."
      />

      <View style={styles.panel}>
        <SettingRow
          label="Weekend only"
          hint="Limit alerts to trips that fit a Friday-to-Sunday or Friday-to-Monday rhythm."
          control={
            <Switch
              value={preferences.weekendOnly}
              onValueChange={(value) => updatePreferences.mutate({ weekendOnly: value })}
            />
          }
        />
        <SettingRow
          label="Direct only"
          hint="Remove connections from your alert stream."
          control={
            <Switch
              value={preferences.directOnly}
              onValueChange={(value) => updatePreferences.mutate({ directOnly: value })}
            />
          }
        />
        <SettingRow
          label="Pause alerts"
          hint="Keep your account active but temporarily stop incoming notifications."
          control={
            <Switch
              value={preferences.alertsPaused}
              onValueChange={(value) => updatePreferences.mutate({ alertsPaused: value })}
            />
          }
        />
        <SettingRow
          label="Telegram alerts"
          hint="Use Telegram if you prefer instant chat delivery."
          control={
            <Switch
              value={preferences.telegramEnabled}
              onValueChange={(value) => updatePreferences.mutate({ telegramEnabled: value })}
            />
          }
        />
        <SettingRow
          label="Push alerts"
          hint="Expo push notifications land on-device when your backend has a token for this app."
          control={
            <Switch
              value={preferences.pushEnabled}
              onValueChange={(value) => updatePreferences.mutate({ pushEnabled: value })}
            />
          }
        />
      </View>

      <View style={styles.panel}>
        <Text style={styles.label}>Minimum score</Text>
        <View style={styles.stepRow}>
          {[60, 70, 80].map((value) => (
            <Pressable
              key={value}
              style={[
                styles.stepButton,
                preferences.minScore === value && styles.stepButtonActive
              ]}
              onPress={() => updatePreferences.mutate({ minScore: value })}
            >
              <Text
                style={[
                  styles.stepButtonLabel,
                  preferences.minScore === value && styles.stepButtonLabelActive
                ]}
              >
                {value}+
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.panel}>
        <Text style={styles.label}>Max price cap</Text>
        <TextInput
          value={maxPrice}
          onChangeText={setMaxPrice}
          keyboardType="number-pad"
          placeholder="Leave empty for no cap"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <Pressable
          style={styles.primaryButton}
          onPress={() =>
            updatePreferences.mutate({
              maxPrice: maxPrice.trim() ? Number(maxPrice) : null
            })
          }
        >
          <Text style={styles.primaryButtonLabel}>Save price cap</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 28,
    padding: spacing.lg,
    marginBottom: spacing.md
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: spacing.sm
  },
  stepRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  stepButton: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  stepButtonActive: {
    backgroundColor: colors.accent
  },
  stepButtonLabel: {
    color: colors.text,
    fontWeight: "800"
  },
  stepButtonLabelActive: {
    color: colors.surface
  },
  input: {
    backgroundColor: colors.background,
    color: colors.text,
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md
  },
  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingVertical: spacing.md,
    alignItems: "center"
  },
  primaryButtonLabel: {
    color: colors.surface,
    fontWeight: "800"
  }
});
