import { addDays, endOfDay, nextFriday, startOfDay, subDays } from "date-fns";
import { Prisma } from "@prisma/client";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { getFlightProvider } from "@/providers";
import { NormalizedFlight } from "@/providers/flight-provider";
import { scoreFlightDeal } from "@/scoring/engine";
import { average, median } from "@/utils/math";

type SearchWindow = {
  dateFrom: string;
  dateTo: string;
  returnFrom: string;
  returnTo: string;
};

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function buildSearchWindows() {
  const windows: SearchWindow[] = [];
  const flex = env.FLEXIBLE_DATE_RANGE_DAYS;
  let cursor = nextFriday(new Date());
  const maxDate = addDays(new Date(), env.FLIGHT_LOOKAHEAD_DAYS);

  while (cursor <= maxDate) {
    const returnStart = addDays(cursor, 2);
    const returnEnd = addDays(cursor, 4);
    windows.push({
      dateFrom: formatDate(subDays(cursor, flex)),
      dateTo: formatDate(addDays(cursor, flex)),
      returnFrom: formatDate(subDays(returnStart, flex)),
      returnTo: formatDate(addDays(returnEnd, flex))
    });
    cursor = addDays(cursor, 7);
  }

  return windows;
}

async function upsertFlight(flight: NormalizedFlight) {
  const savedFlight = await prisma.flight.upsert({
    where: {
      provider_providerFlightId: {
        provider: flight.provider,
        providerFlightId: flight.providerFlightId
      }
    },
    update: {
      routeKey: flight.routeKey,
      origin: flight.origin,
      destination: flight.destination,
      destinationCity: flight.destinationCity,
      destinationCountry: flight.destinationCountry,
      departureAt: flight.departureAt,
      arrivalAt: flight.arrivalAt,
      returnDepartureAt: flight.returnDepartureAt,
      returnArrivalAt: flight.returnArrivalAt,
      nights: flight.nights,
      price: flight.price,
      currency: flight.currency,
      direct: flight.direct,
      stops: flight.stops,
      durationMinutes: flight.durationMinutes,
      bookingLink: flight.bookingLink,
      deepLink: flight.deepLink
    },
    create: {
      provider: flight.provider,
      providerFlightId: flight.providerFlightId,
      routeKey: flight.routeKey,
      origin: flight.origin,
      destination: flight.destination,
      destinationCity: flight.destinationCity,
      destinationCountry: flight.destinationCountry,
      departureAt: flight.departureAt,
      arrivalAt: flight.arrivalAt,
      returnDepartureAt: flight.returnDepartureAt,
      returnArrivalAt: flight.returnArrivalAt,
      nights: flight.nights,
      price: flight.price,
      currency: flight.currency,
      direct: flight.direct,
      stops: flight.stops,
      durationMinutes: flight.durationMinutes,
      bookingLink: flight.bookingLink,
      deepLink: flight.deepLink
    }
  });

  await prisma.flightObservation.create({
    data: {
      flightId: savedFlight.id,
      routeKey: flight.routeKey,
      origin: flight.origin,
      destination: flight.destination,
      departureDate: startOfDay(flight.departureAt),
      returnDate: flight.returnDepartureAt ? startOfDay(flight.returnDepartureAt) : null,
      price: flight.price,
      currency: flight.currency,
      provider: flight.provider
    }
  });

  return savedFlight;
}

export async function fetchAndStoreFlights() {
  const provider = getFlightProvider();
  const windows = buildSearchWindows();
  const seen = new Set<string>();
  let importedFlights = 0;

  for (const window of windows) {
    const rawFlights = await provider.searchFlights({
      origin: env.DEFAULT_ORIGIN,
      dateFrom: window.dateFrom,
      dateTo: window.dateTo,
      returnFrom: window.returnFrom,
      returnTo: window.returnTo,
      limit: 30
    });

    const flights = await provider.normalizeFlights(rawFlights);

    for (const flight of flights) {
      const key = `${flight.provider}:${flight.providerFlightId}`;

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      await upsertFlight(flight);
      importedFlights += 1;
    }
  }

  return {
    windows: windows.length,
    importedFlights
  };
}

export async function computeRouteStats() {
  const observationWindowStart = subDays(new Date(), env.ROUTE_HISTORY_WINDOW_DAYS);
  const observations = await prisma.flightObservation.findMany({
    where: {
      observedAt: {
        gte: observationWindowStart
      }
    },
    orderBy: {
      observedAt: "desc"
    }
  });

  const grouped = new Map<string, typeof observations>();

  for (const observation of observations) {
    const current = grouped.get(observation.routeKey) ?? [];
    current.push(observation);
    grouped.set(observation.routeKey, current);
  }

  for (const [routeKey, routeObservations] of grouped) {
    const prices = routeObservations.map((entry) => entry.price);
    const latest = routeObservations[0];

    await prisma.routeStat.upsert({
      where: { routeKey },
      update: {
        origin: latest.origin,
        destination: latest.destination,
        avgPrice: average(prices),
        medianPrice: median(prices),
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
        sampleCount: prices.length,
        lastComputedAt: new Date(),
        metadata: {
          windowDays: env.ROUTE_HISTORY_WINDOW_DAYS
        }
      },
      create: {
        routeKey,
        origin: latest.origin,
        destination: latest.destination,
        avgPrice: average(prices),
        medianPrice: median(prices),
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
        sampleCount: prices.length,
        lastComputedAt: new Date(),
        metadata: {
          windowDays: env.ROUTE_HISTORY_WINDOW_DAYS
        }
      }
    });
  }

  return {
    routesComputed: grouped.size
  };
}

export async function detectDeals() {
  const flights = await prisma.flight.findMany({
    where: {
      departureAt: {
        gte: new Date(),
        lte: endOfDay(addDays(new Date(), env.FLIGHT_LOOKAHEAD_DAYS))
      }
    },
    orderBy: {
      departureAt: "asc"
    }
  });

  let createdOrUpdatedDeals = 0;

  for (const flight of flights) {
    const routeStat = await prisma.routeStat.findUnique({
      where: { routeKey: flight.routeKey }
    });

    const scoring = scoreFlightDeal(
      {
        provider: flight.provider,
        providerFlightId: flight.providerFlightId,
        routeKey: flight.routeKey,
        origin: flight.origin,
        destination: flight.destination,
        destinationCity: flight.destinationCity,
        destinationCountry: flight.destinationCountry,
        departureAt: flight.departureAt,
        arrivalAt: flight.arrivalAt,
        returnDepartureAt: flight.returnDepartureAt,
        returnArrivalAt: flight.returnArrivalAt,
        nights: flight.nights,
        price: flight.price,
        currency: flight.currency,
        direct: flight.direct,
        stops: flight.stops,
        durationMinutes: flight.durationMinutes,
        bookingLink: flight.bookingLink,
        deepLink: flight.deepLink
      },
      routeStat
    );

    if (scoring.totalScore < env.DEAL_SCORE_THRESHOLD && !scoring.extremeCheap) {
      continue;
    }

    await prisma.deal.upsert({
      where: { flightId: flight.id },
      update: {
        score: scoring.totalScore,
        reasons: scoring.reasons as Prisma.InputJsonValue,
        scoreBreakdown: scoring.breakdown as Prisma.InputJsonValue,
        priceDeltaPct: scoring.priceDeltaPct,
        extremeCheap: scoring.extremeCheap,
        historicalSnapshot: scoring.historicalSnapshot as Prisma.InputJsonValue
      },
      create: {
        flightId: flight.id,
        score: scoring.totalScore,
        reasons: scoring.reasons as Prisma.InputJsonValue,
        scoreBreakdown: scoring.breakdown as Prisma.InputJsonValue,
        priceDeltaPct: scoring.priceDeltaPct,
        extremeCheap: scoring.extremeCheap,
        historicalSnapshot: scoring.historicalSnapshot as Prisma.InputJsonValue
      }
    });

    createdOrUpdatedDeals += 1;
  }

  return {
    scannedFlights: flights.length,
    createdOrUpdatedDeals
  };
}

export async function listDeals(limit = 25) {
  return prisma.deal.findMany({
    take: limit,
    orderBy: [{ score: "desc" }, { createdAt: "desc" }],
    include: {
      flight: true
    }
  });
}

export async function getDealById(id: string) {
  return prisma.deal.findUnique({
    where: { id },
    include: {
      flight: true
    }
  });
}
