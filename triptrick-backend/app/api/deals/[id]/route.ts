import { fail, ok } from "@/lib/api";
import { serializeDeal } from "@/modules/deals/serializer";
import { getDealById } from "@/modules/deals/service";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const deal = await getDealById(id);

  if (!deal) {
    return fail(404, "Deal not found");
  }

  return ok({
    deal: serializeDeal(deal)
  });
}
