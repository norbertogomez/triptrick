export type FlightSearchParams = {
  origin: string;
  dateFrom: string;
  dateTo: string;
  returnFrom?: string;
  returnTo?: string;
  adults?: number;
  limit?: number;
};

export type NormalizedFlight = {
  provider: string;
  providerFlightId: string;
  routeKey: string;
  origin: string;
  destination: string;
  destinationCity: string;
  destinationCountry: string;
  departureAt: Date;
  arrivalAt: Date;
  returnDepartureAt: Date | null;
  returnArrivalAt: Date | null;
  nights: number;
  price: number;
  currency: string;
  direct: boolean;
  stops: number;
  durationMinutes: number;
  bookingLink: string | null;
  deepLink: string | null;
};

export interface FlightProvider {
  searchFlights(params: FlightSearchParams): Promise<unknown[]>;
  normalizeFlights(rawFlights: unknown[]): Promise<NormalizedFlight[]>;
}
