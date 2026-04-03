import { apiRequest } from "@/services/api";
import { Deal } from "@/services/types";

export async function getDeals() {
  const response = await apiRequest<{ deals: Deal[] }>("/api/deals/latest");
  return response.deals;
}

export async function getDeal(id: string) {
  const response = await apiRequest<{ deal: Deal }>(`/api/deals/${id}`);
  return response.deal;
}
