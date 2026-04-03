import { computeRouteStats } from "@/modules/deals/service";

export async function runComputeStatsJob() {
  return computeRouteStats();
}
