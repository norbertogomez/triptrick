import { StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "@/constants/theme";

export function EmptyState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    borderColor: colors.border,
    borderWidth: 1,
    padding: spacing.xl,
    gap: spacing.sm
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800"
  },
  description: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22
  }
});
