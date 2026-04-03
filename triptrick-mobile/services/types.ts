export type Deal = {
  id: string;
  score: number;
  reasons: string[];
  scoreBreakdown: Record<string, number>;
  priceDeltaPct: number | null;
  extremeCheap: boolean;
  createdAt: string;
  flight: {
    id: string;
    origin: string;
    destination: string;
    destinationCity: string;
    destinationCountry: string;
    departureAt: string;
    arrivalAt: string;
    returnDepartureAt: string | null;
    returnArrivalAt: string | null;
    nights: number;
    price: number;
    currency: string;
    direct: boolean;
    stops: number;
    durationMinutes: number;
    bookingLink: string | null;
    deepLink: string | null;
  };
};

export type Preferences = {
  minScore: number;
  weekendOnly: boolean;
  directOnly: boolean;
  maxPrice: number | null;
  preferredTripMinDays: number;
  preferredTripMaxDays: number;
  alertsPaused: boolean;
  telegramEnabled: boolean;
  pushEnabled: boolean;
};

export type AuthResponse = {
  token: string;
  user: {
    id: string;
    email: string;
    name?: string | null;
    preferences?: Preferences | null;
    telegramConnection?: {
      chatId: string;
      username?: string | null;
      paused: boolean;
    } | null;
  };
};
