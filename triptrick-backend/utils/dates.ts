import {
  addDays,
  differenceInCalendarDays,
  formatISO,
  parseISO,
  startOfDay
} from "date-fns";

export function buildDateRange(center: Date, flexDays: number) {
  return {
    from: formatISO(startOfDay(addDays(center, -flexDays)), { representation: "date" }),
    to: formatISO(startOfDay(addDays(center, flexDays)), { representation: "date" })
  };
}

export function nightsBetween(departure: string | Date, arrival: string | Date) {
  const start = typeof departure === "string" ? parseISO(departure) : departure;
  const end = typeof arrival === "string" ? parseISO(arrival) : arrival;

  return Math.max(0, differenceInCalendarDays(end, start));
}

export function isWeekendTrip(departure: Date, returnDeparture?: Date | null) {
  if (!returnDeparture) {
    return false;
  }

  const departureDay = departure.getUTCDay();
  const returnDay = returnDeparture.getUTCDay();

  return departureDay === 5 && (returnDay === 0 || returnDay === 1);
}
