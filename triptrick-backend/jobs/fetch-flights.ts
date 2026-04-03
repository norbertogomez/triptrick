import { fetchAndStoreFlights } from "@/modules/deals/service";

export async function runFetchFlightsJob() {
  return fetchAndStoreFlights();
}
