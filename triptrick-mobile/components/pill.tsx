import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "@/constants/theme";

export function Pill({
  label,
  tone = "neutral"
}: {
  label: string;
  tone?: "neutral" | "accent" | "success";
}) {
  return (
    <View
      style={[
        styles.pill,
        tone === "accent" && styles.accent,
        tone === "success" && styles.success
      ]}
    >
      <Text
        style={[
          styles.label,
          tone === "accent" && styles.accentLabel,
          tone === "success" && styles.successLabel
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6
  },
  accent: {
    backgroundColor: colors.accentSoft
  },
  success: {
    backgroundColor: "#DFF3E8"
  },
  label: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "700"
  },
  accentLabel: {
    color: colors.accent
  },
  successLabel: {
    color: colors.success
  }
});
