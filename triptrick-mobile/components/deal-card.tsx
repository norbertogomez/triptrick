import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, spacing } from "@/constants/theme";
import { Deal } from "@/services/types";
import { useSavedDealsStore } from "@/store/saved-deals-store";

function formatTrip(deal: Deal) {
  const departure = new Date(deal.flight.departureAt).toLocaleDateString();
  return `${departure} · ${deal.flight.nights} nights`;
}

export function DealCard({ deal }: { deal: Deal }) {
  const savedIds = useSavedDealsStore((state) => state.savedIds);
  const toggleSaved = useSavedDealsStore((state) => state.toggleSaved);
  const isSaved = savedIds.includes(deal.id);

  return (
    <Link href={`/deals/${deal.id}`} asChild>
      <Pressable style={styles.card}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.route}>
              {deal.flight.origin} to {deal.flight.destinationCity}
            </Text>
            <Text style={styles.meta}>
              {deal.flight.destinationCountry} · {formatTrip(deal)}
            </Text>
          </View>
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              toggleSaved(deal.id);
            }}
            style={styles.saveButton}
          >
            <Text style={styles.saveButtonLabel}>{isSaved ? "Saved" : "Save"}</Text>
          </Pressable>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>
            €{deal.flight.price}
          </Text>
          <Text style={styles.score}>{deal.score}/100</Text>
        </View>

        <Text style={styles.reason}>{deal.reasons.join(" · ")}</Text>

        <View style={styles.bottomRow}>
          <Text style={styles.bottomMeta}>
            {deal.flight.direct ? "Direct flight" : `${deal.flight.stops} stops`}
          </Text>
          <Text style={styles.bottomMeta}>
            {Math.round(deal.flight.durationMinutes / 60)}h total
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.md
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md
  },
  route: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800"
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 4
  },
  saveButton: {
    alignSelf: "flex-start",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8
  },
  saveButtonLabel: {
    color: colors.text,
    fontWeight: "700"
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end"
  },
  price: {
    color: colors.text,
    fontSize: 42,
    fontWeight: "900"
  },
  score: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: "800"
  },
  reason: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between"
  },
  bottomMeta: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "600"
  }
});
