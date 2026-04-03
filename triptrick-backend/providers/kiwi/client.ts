import { FlightProvider, FlightSearchParams, NormalizedFlight } from "@/providers/flight-provider";
import { nightsBetween } from "@/utils/dates";

const providerName = "kiwi";

type KiwiRouteSegment = {
  cityFrom: string;
  cityTo: string;
  flyFrom: string;
  flyTo: string;
  local_departure: string;
  local_arrival: string;
};

type KiwiFlight = {
  id: string;
  cityTo: string;
  countryTo: { name: string };
  flyFrom: string;
  flyTo: string;
  local_departure: string;
  local_arrival: string;
  route: KiwiRouteSegment[];
  price: number;
  booking_token?: string;
  deep_link?: string;
  conversion?: { EUR?: number };
  nightsInDest?: number;
  duration: {
    total: number;
  };
};

export class KiwiTequilaProvider implements FlightProvider {
  constructor(
    private readonly apiKey: string,
    private readonly baseUrl: string
  ) {}

  async searchFlights(params: FlightSearchParams): Promise<unknown[]> {
    const searchParams = new URLSearchParams({
      fly_from: params.origin,
      date_from: params.dateFrom,
      date_to: params.dateTo,
      curr: "EUR",
      limit: String(params.limit ?? 50),
      adults: String(params.adults ?? 1),
      max_stopovers: "2",
      sort: "price",
      asc: "1"
    });

    if (params.returnFrom) {
      searchParams.set("return_from", params.returnFrom);
    }

    if (params.returnTo) {
      searchParams.set("return_to", params.returnTo);
    }

    const response = await fetch(`${this.baseUrl}/v2/search?${searchParams.toString()}`, {
      headers: {
        apikey: this.apiKey
      },
      cache: "no-store"
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Kiwi search failed (${response.status}): ${body}`);
    }

    const json = (await response.json()) as { data?: KiwiFlight[] };
    return json.data ?? [];
  }

  async normalizeFlights(rawFlights: unknown[]): Promise<NormalizedFlight[]> {
    return rawFlights.map((rawFlight) => {
      const flight = rawFlight as KiwiFlight;
      const outbound = flight.route[0];
      const inbound = flight.route[flight.route.length - 1];
      const departureAt = new Date(outbound.local_departure);
      const arrivalAt = new Date(outbound.local_arrival);
      const returnDepartureAt =
        flight.route.length > 1 ? new Date(inbound.local_departure) : null;
      const returnArrivalAt = flight.route.length > 1 ? new Date(inbound.local_arrival) : null;
      const stops = Math.max(0, flight.route.length - 2);
      const nights =
        flight.nightsInDest ??
        (returnDepartureAt ? nightsBetween(departureAt, returnDepartureAt) : 0);

      return {
        provider: providerName,
        providerFlightId: flight.id,
        routeKey: `${flight.flyFrom}-${flight.flyTo}`,
        origin: flight.flyFrom,
        destination: flight.flyTo,
        destinationCity: flight.cityTo,
        destinationCountry: flight.countryTo.name,
        departureAt,
        arrivalAt,
        returnDepartureAt,
        returnArrivalAt,
        nights,
        price: flight.conversion?.EUR ?? flight.price,
        currency: "EUR",
        direct: stops === 0,
        stops,
        durationMinutes: Math.round(flight.duration.total / 60),
        bookingLink: flight.booking_token
          ? `https://www.kiwi.com/deep?token=${flight.booking_token}`
          : null,
        deepLink: flight.deep_link ?? null
      };
    });
  }
}
