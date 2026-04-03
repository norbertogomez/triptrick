type TelegramDeal = {
  id: string;
  score: number;
  reasons: string[];
  flight: {
    origin: string;
    destinationCity: string;
    destinationCountry: string;
    departureAt: Date;
    returnDepartureAt: Date | null;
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

export function formatDealMessage(deal: TelegramDeal) {
  const travelWindow = [
    new Date(deal.flight.departureAt).toLocaleDateString(),
    deal.flight.returnDepartureAt
      ? new Date(deal.flight.returnDepartureAt).toLocaleDateString()
      : null
  ]
    .filter(Boolean)
    .join(" → ");

  return [
    `🔥 ${deal.flight.origin} → ${deal.flight.destinationCity} for €${deal.flight.price}`,
    `${deal.flight.destinationCountry} · ${deal.flight.nights} nights · ${travelWindow}`,
    `${deal.flight.direct ? "Direct" : `${deal.flight.stops} stops`} · ${Math.round(deal.flight.durationMinutes / 60)}h total · score ${deal.score}/100`,
    deal.reasons.join(" | "),
    deal.flight.deepLink ?? deal.flight.bookingLink ?? "No affiliate redirect available yet"
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatLatestIntro(count: number) {
  if (count === 0) {
    return "No deals are stored yet. Run the backend pipeline first, then try /latest again.";
  }

  return `Latest Triptrick deals: ${count} option${count === 1 ? "" : "s"} right now.`;
}
