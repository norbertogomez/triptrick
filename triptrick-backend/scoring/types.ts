import { RouteStat } from "@prisma/client";

import { NormalizedFlight } from "@/providers/flight-provider";

export type ScoreBreakdown = {
  absolute: number;
  relative: number;
  weekend: number;
  duration: number;
  seasonality: number;
  popularity: number;
  rarity: number;
  practicality: number;
};

export type ScoringResult = {
  totalScore: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
  priceDeltaPct: number | null;
  extremeCheap: boolean;
  historicalSnapshot: {
    avgPrice: number | null;
    medianPrice: number | null;
    minPrice: number | null;
    maxPrice: number | null;
    sampleCount: number;
  };
};

export type ScoringContext = {
  flight: NormalizedFlight;
  routeStat: RouteStat | null;
  destinationPopularity: number;
  seasonalFit: number;
};
