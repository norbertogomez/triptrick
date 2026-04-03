import { getMonth } from "date-fns";

import { env } from "@/lib/env";
import { getDestinationPopularity } from "@/modules/deals/destination-data";
import { NormalizedFlight } from "@/providers/flight-provider";
import { SCORE_WEIGHTS } from "@/scoring/config";
import { ScoringResult } from "@/scoring/types";
import { isWeekendTrip } from "@/utils/dates";
import { clamp } from "@/utils/math";

const PEAK_MONTHS = new Set([5, 6, 7, 11]);

function seasonalFit(flight: NormalizedFlight) {
  const month = getMonth(flight.departureAt);
  const inPeakSeason = PEAK_MONTHS.has(month);
  const shoulderSeasonScore = inPeakSeason ? 0.5 : 0.9;
  const mildWeatherBonus =
    ["FCO", "NAP", "LIS", "ATH", "BCN"].includes(flight.destination) && !inPeakSeason ? 0.1 : 0;

  return clamp(shoulderSeasonScore + mildWeatherBonus);
}

export function scoreFlightDeal(
  flight: NormalizedFlight,
  routeStat: {
    avgPrice: number;
    medianPrice: number;
    minPrice: number;
    maxPrice: number;
    sampleCount: number;
  } | null
): ScoringResult {
  const popularity = getDestinationPopularity(flight.destination);
  const absolute = clamp(1 - flight.price / 250);
  const historicalPrice = routeStat?.medianPrice || routeStat?.avgPrice || null;
  const priceDeltaPct =
    historicalPrice && historicalPrice > 0 ? (historicalPrice - flight.price) / historicalPrice : null;
  const relative = clamp(priceDeltaPct ?? 0.18, 0, 1);
  const weekend = isWeekendTrip(flight.departureAt, flight.returnDepartureAt)
    ? 1
    : flight.departureAt.getUTCDay() >= 4
      ? 0.7
      : 0.35;
  const durationTargetDistance = Math.abs(flight.nights - 3);
  const duration = clamp(1 - durationTargetDistance / 5);
  const seasonality = seasonalFit(flight);
  const rarity = clamp((priceDeltaPct ?? 0) * 1.6 + (routeStat && flight.price <= routeStat.minPrice ? 0.2 : 0));
  const practicality = clamp((flight.direct ? 0.7 : 0.35) + clamp(1 - flight.durationMinutes / 480) * 0.3);

  const breakdown = {
    absolute: Math.round(absolute * 100),
    relative: Math.round(relative * 100),
    weekend: Math.round(weekend * 100),
    duration: Math.round(duration * 100),
    seasonality: Math.round(seasonality * 100),
    popularity: Math.round(popularity * 100),
    rarity: Math.round(rarity * 100),
    practicality: Math.round(practicality * 100)
  };

  const totalScore = Math.round(
    breakdown.absolute * SCORE_WEIGHTS.absolute +
      breakdown.relative * SCORE_WEIGHTS.relative +
      breakdown.weekend * SCORE_WEIGHTS.weekend +
      breakdown.duration * SCORE_WEIGHTS.duration +
      breakdown.seasonality * SCORE_WEIGHTS.seasonality +
      breakdown.popularity * SCORE_WEIGHTS.popularity +
      breakdown.rarity * SCORE_WEIGHTS.rarity +
      breakdown.practicality * SCORE_WEIGHTS.practicality
  );

  const reasons: string[] = [];

  if (priceDeltaPct !== null && priceDeltaPct > 0.15) {
    reasons.push(`${Math.round(priceDeltaPct * 100)}% cheaper than usual`);
  }

  if (weekend >= 0.85) {
    reasons.push("perfect weekend trip");
  }

  if (rarity >= 0.7) {
    reasons.push("rare price drop");
  }

  if (flight.direct) {
    reasons.push("direct routing keeps it practical");
  }

  if (absolute >= 0.8) {
    reasons.push(`absolute low price at €${flight.price}`);
  }

  const extremeCheap =
    (priceDeltaPct !== null && priceDeltaPct >= env.EXTREME_CHEAPNESS_THRESHOLD) || flight.price <= 30;

  return {
    totalScore,
    breakdown,
    reasons,
    priceDeltaPct,
    extremeCheap,
    historicalSnapshot: {
      avgPrice: routeStat?.avgPrice ?? null,
      medianPrice: routeStat?.medianPrice ?? null,
      minPrice: routeStat?.minPrice ?? null,
      maxPrice: routeStat?.maxPrice ?? null,
      sampleCount: routeStat?.sampleCount ?? 0
    }
  };
}
