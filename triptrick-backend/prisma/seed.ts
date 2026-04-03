import "dotenv/config";

import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function main() {
  const email = "demo@triptrick.app";
  const existing = await prisma.user.findUnique({ where: { email } });

  if (!existing) {
    await prisma.user.create({
      data: {
        email,
        name: "Demo User",
        passwordHash: await hashPassword("triptrick123"),
        preferences: {
          create: {
            minScore: 70
          }
        }
      }
    });
  }
}

void main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
