import { env } from "@/lib/env";
import { FlightProvider } from "@/providers/flight-provider";
import { KiwiTequilaProvider } from "@/providers/kiwi/client";

let cachedProvider: FlightProvider | null = null;

export function getFlightProvider(): FlightProvider {
  if (!env.KIWI_API_KEY) {
    throw new Error("KIWI_API_KEY is required to fetch live flights");
  }

  if (!cachedProvider) {
    cachedProvider = new KiwiTequilaProvider(env.KIWI_API_KEY, env.KIWI_API_BASE_URL);
  }

  return cachedProvider;
}
