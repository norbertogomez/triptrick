import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";
import { SectionHeader } from "@/components/section-header";
import { colors, spacing } from "@/constants/theme";
import { useLogin, useRegister } from "@/hooks/useAuthActions";
import { useAuthStore } from "@/store/auth-store";

export default function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("demo@triptrick.app");
  const [password, setPassword] = useState("triptrick123");

  if (user) {
    return (
      <Screen>
        <SectionHeader
          eyebrow="Profile"
          title={user.name ? `Hi, ${user.name}` : user.email}
          description="Your mobile session is active and ready to sync preferences with the backend."
        />

        <View style={styles.panel}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user.email}</Text>
        </View>

        <Pressable style={styles.primaryButton} onPress={clearSession}>
          <Text style={styles.primaryButtonLabel}>Sign out</Text>
        </Pressable>
      </Screen>
    );
  }

  const mutation = mode === "login" ? loginMutation : registerMutation;

  return (
    <Screen>
      <SectionHeader
        eyebrow="Profile"
        title="Create a session"
        description="Use the backend auth routes directly from the app, then manage preferences and Telegram linking from the other tabs."
      />

      <View style={styles.modeRow}>
        <Pressable
          style={[styles.modeButton, mode === "login" && styles.modeButtonActive]}
          onPress={() => setMode("login")}
        >
          <Text style={[styles.modeLabel, mode === "login" && styles.modeLabelActive]}>Login</Text>
        </Pressable>
        <Pressable
          style={[styles.modeButton, mode === "register" && styles.modeButtonActive]}
          onPress={() => setMode("register")}
        >
          <Text style={[styles.modeLabel, mode === "register" && styles.modeLabelActive]}>Register</Text>
        </Pressable>
      </View>

      <View style={styles.panel}>
        {mode === "register" ? (
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        ) : null}
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />
        <Pressable
          style={styles.primaryButton}
          onPress={() =>
            mutation.mutate(
              mode === "login"
                ? { email, password }
                : { email, password, name }
            )
          }
        >
          <Text style={styles.primaryButtonLabel}>
            {mutation.isPending ? "Working..." : mode === "login" ? "Log in" : "Create account"}
          </Text>
        </Pressable>
      </View>

      {mutation.isError ? (
        <EmptyState
          title="Auth request failed"
          description={mutation.error instanceof Error ? mutation.error.message : "Unable to complete the request."}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1
  },
  value: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800"
  },
  modeRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  modeButton: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: 18,
    paddingVertical: spacing.sm,
    alignItems: "center"
  },
  modeButtonActive: {
    backgroundColor: colors.text
  },
  modeLabel: {
    color: colors.text,
    fontWeight: "800"
  },
  modeLabelActive: {
    color: colors.surface
  },
  input: {
    backgroundColor: colors.background,
    color: colors.text,
    borderRadius: 18,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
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
