import { prisma } from "@/prisma";

export async function getLatestDeals(limit = 5) {
  return prisma.deal.findMany({
    take: limit,
    orderBy: [{ score: "desc" }, { createdAt: "desc" }],
    include: {
      flight: true
    }
  });
}
