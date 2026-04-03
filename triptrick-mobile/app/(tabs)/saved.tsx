import { StyleSheet } from "react-native";

import { DealCard } from "@/components/deal-card";
import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";
import { SectionHeader } from "@/components/section-header";
import { useDeals } from "@/hooks/useDeals";
import { useSavedDealsStore } from "@/store/saved-deals-store";

export default function SavedScreen() {
  const dealsQuery = useDeals();
  const savedIds = useSavedDealsStore((state) => state.savedIds);
  const savedDeals = (dealsQuery.data ?? []).filter((deal) => savedIds.includes(deal.id));

  return (
    <Screen>
      <SectionHeader
        eyebrow="Saved"
        title="Your shortlist"
        description="A lightweight watchlist for deals you want to revisit before prices move."
      />

      {savedDeals.length > 0 ? (
        savedDeals.map((deal) => <DealCard key={deal.id} deal={deal} />)
      ) : (
        <EmptyState
          title="Nothing saved yet"
          description="Save deals from the feed or detail screen to keep a short travel shortlist here."
        />
      )}
    </Screen>
  );
}
