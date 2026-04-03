import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "@/constants/theme";

export function SettingRow({
  label,
  hint,
  control
}: {
  label: string;
  hint?: string;
  control: ReactNode;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View>{control}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md
  },
  copy: {
    flex: 1,
    gap: 4
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700"
  },
  hint: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19
  }
});
