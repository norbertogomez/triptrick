import { ok } from "@/lib/api";
import { serializeDeal } from "@/modules/deals/serializer";
import { listDeals } from "@/modules/deals/service";

export async function GET() {
  const deals = await listDeals(10);

  return ok({
    deals: deals.map(serializeDeal)
  });
}
