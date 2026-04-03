import { ok } from "@/lib/api";
import { serializeDeal } from "@/modules/deals/serializer";
import { listDeals } from "@/modules/deals/service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "25");
  const deals = await listDeals(limit);

  return ok({
    deals: deals.map(serializeDeal)
  });
}
