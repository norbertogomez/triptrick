import * as Linking from "expo-linking";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { Pill } from "@/components/pill";
import { Screen } from "@/components/screen";
import { SectionHeader } from "@/components/section-header";
import { colors, spacing } from "@/constants/theme";
import { useDeal } from "@/hooks/useDeals";
import { useSavedDealsStore } from "@/store/saved-deals-store";

export default function DealDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const dealQuery = useDeal(params.id);
  const savedIds = useSavedDealsStore((state) => state.savedIds);
  const toggleSaved = useSavedDealsStore((state) => state.toggleSaved);

  if (dealQuery.isLoading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.accent} />
      </Screen>
    );
  }

  if (dealQuery.isError || !dealQuery.data) {
    return (
      <Screen>
        <EmptyState
          title="Deal not available"
          description={dealQuery.error instanceof Error ? dealQuery.error.message : "We could not load this deal."}
        />
      </Screen>
    );
  }

  const deal = dealQuery.data;
  const saved = savedIds.includes(deal.id);
  const bookingLink = deal.flight.deepLink ?? deal.flight.bookingLink;

  return (
    <Screen>
      <SectionHeader
        eyebrow="Deal detail"
        title={`${deal.flight.origin} to ${deal.flight.destinationCity}`}
        description={`${deal.flight.destinationCountry} · score ${deal.score}/100`}
      />

      <View style={styles.panel}>
        <Text style={styles.price}>€{deal.flight.price}</Text>
        <View style={styles.pills}>
          <Pill label={`${deal.flight.nights} nights`} tone="accent" />
          <Pill label={deal.flight.direct ? "Direct" : `${deal.flight.stops} stops`} />
          {deal.extremeCheap ? <Pill label="Extreme cheapness" tone="success" /> : null}
        </View>
        <Text style={styles.copy}>
          Depart {new Date(deal.flight.departureAt).toLocaleString()}
        </Text>
        {deal.flight.returnDepartureAt ? (
          <Text style={styles.copy}>
            Return {new Date(deal.flight.returnDepartureAt).toLocaleString()}
          </Text>
        ) : null}
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>Why this is interesting</Text>
        {deal.reasons.map((reason) => (
          <Text key={reason} style={styles.reason}>
            • {reason}
          </Text>
        ))}
      </View>

      <View style={styles.panel}>
        <Text style={styles.sectionTitle}>Score breakdown</Text>
        {Object.entries(deal.scoreBreakdown).map(([key, value]) => (
          <View key={key} style={styles.breakdownRow}>
            <Text style={styles.breakdownLabel}>{key}</Text>
            <Text style={styles.breakdownValue}>{value}</Text>
          </View>
        ))}
      </View>

      <Pressable style={styles.primaryButton} onPress={() => toggleSaved(deal.id)}>
        <Text style={styles.primaryButtonLabel}>{saved ? "Remove from saved deals" : "Save this deal"}</Text>
      </Pressable>

      {bookingLink ? (
        <Pressable style={styles.secondaryButton} onPress={() => void Linking.openURL(bookingLink)}>
          <Text style={styles.secondaryButtonLabel}>Open affiliate redirect</Text>
        </Pressable>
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
    gap: spacing.sm,
    marginBottom: spacing.md
  },
  price: {
    color: colors.text,
    fontSize: 48,
    fontWeight: "900"
  },
  pills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  copy: {
    color: colors.textMuted,
    fontSize: 15
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800"
  },
  reason: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4
  },
  breakdownLabel: {
    color: colors.textMuted,
    textTransform: "capitalize"
  },
  breakdownValue: {
    color: colors.text,
    fontWeight: "800"
  },
  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingVertical: spacing.md,
    alignItems: "center",
    marginBottom: spacing.sm
  },
  primaryButtonLabel: {
    color: colors.surface,
    fontWeight: "800",
    fontSize: 15
  },
  secondaryButton: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    paddingVertical: spacing.md,
    alignItems: "center"
  },
  secondaryButtonLabel: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 15
  }
});
