import { Deal, Flight } from "@prisma/client";

type DealWithRelations = Deal & {
  flight: Flight;
};

export function serializeDeal(deal: DealWithRelations) {
  return {
    id: deal.id,
    score: deal.score,
    reasons: deal.reasons,
    scoreBreakdown: deal.scoreBreakdown,
    priceDeltaPct: deal.priceDeltaPct,
    extremeCheap: deal.extremeCheap,
    createdAt: deal.createdAt,
    flight: {
      id: deal.flight.id,
      origin: deal.flight.origin,
      destination: deal.flight.destination,
      destinationCity: deal.flight.destinationCity,
      destinationCountry: deal.flight.destinationCountry,
      departureAt: deal.flight.departureAt,
      arrivalAt: deal.flight.arrivalAt,
      returnDepartureAt: deal.flight.returnDepartureAt,
      returnArrivalAt: deal.flight.returnArrivalAt,
      nights: deal.flight.nights,
      price: deal.flight.price,
      currency: deal.flight.currency,
      direct: deal.flight.direct,
      stops: deal.flight.stops,
      durationMinutes: deal.flight.durationMinutes,
      bookingLink: deal.flight.bookingLink,
      deepLink: deal.flight.deepLink
    }
  };
}
