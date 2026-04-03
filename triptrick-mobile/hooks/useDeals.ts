import { useQuery } from "@tanstack/react-query";

import { getDeal, getDeals } from "@/services/deals";

export function useDeals() {
  return useQuery({
    queryKey: ["deals"],
    queryFn: getDeals
  });
}

export function useDeal(id: string) {
  return useQuery({
    queryKey: ["deal", id],
    queryFn: () => getDeal(id),
    enabled: Boolean(id)
  });
}
