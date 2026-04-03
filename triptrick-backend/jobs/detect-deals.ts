import { detectDeals } from "@/modules/deals/service";

export async function runDetectDealsJob() {
  return detectDeals();
}
