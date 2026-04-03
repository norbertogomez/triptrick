import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { DealCard } from "@/components/deal-card";
import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";
import { SectionHeader } from "@/components/section-header";
import { Pill } from "@/components/pill";
import { colors, spacing } from "@/constants/theme";
import { useDeals } from "@/hooks/useDeals";

export default function HomeScreen() {
  const dealsQuery = useDeals();

  return (
    <Screen>
      <SectionHeader
        eyebrow="Triptrick"
        title="Cheap flights, filtered for timing."
        description="A fast feed of Palma-origin deals with price context, weekend fit, and practical routing baked into the score."
      />

      <View style={styles.hero}>
        <Pill label="Origin PMI" tone="accent" />
        <Text style={styles.heroTitle}>Latest curation</Text>
        <Text style={styles.heroCopy}>
          Focused on quick escapes, low fares, and routes worth acting on before they disappear.
        </Text>
      </View>

      {dealsQuery.isLoading ? (
        <ActivityIndicator color={colors.accent} />
      ) : dealsQuery.isError ? (
        <EmptyState
          title="Feed unavailable"
          description={dealsQuery.error instanceof Error ? dealsQuery.error.message : "Unable to load deals."}
        />
      ) : dealsQuery.data && dealsQuery.data.length > 0 ? (
        dealsQuery.data.map((deal) => <DealCard key={deal.id} deal={deal} />)
      ) : (
        <EmptyState
          title="No deals yet"
          description="Once the backend cron pipeline runs, fresh flight deals will appear here."
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.text,
    borderRadius: 32,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm
  },
  heroTitle: {
    color: colors.surface,
    fontSize: 28,
    fontWeight: "800"
  },
  heroCopy: {
    color: "#DDD3C5",
    fontSize: 15,
    lineHeight: 22
  }
});
