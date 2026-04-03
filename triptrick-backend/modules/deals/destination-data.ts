export const DESTINATION_POPULARITY: Record<string, number> = {
  FCO: 0.92,
  MXP: 0.88,
  BCN: 0.94,
  LIS: 0.83,
  OPO: 0.71,
  BER: 0.76,
  CDG: 0.9,
  ORY: 0.86,
  VIE: 0.74,
  PRG: 0.79,
  BUD: 0.8,
  ATH: 0.89,
  NAP: 0.82,
  ZRH: 0.65,
  SOF: 0.58
};

export function getDestinationPopularity(destination: string) {
  return DESTINATION_POPULARITY[destination] ?? 0.6;
}
