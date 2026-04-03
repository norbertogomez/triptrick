import { comparePassword, hashPassword, signAccessToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function registerUser(input: {
  email: string;
  password: string;
  name?: string;
}) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() }
  });

  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      passwordHash: await hashPassword(input.password),
      name: input.name,
      preferences: {
        create: {}
      }
    },
    include: {
      preferences: true
    }
  });

  return {
    user,
    token: signAccessToken({ sub: user.id, email: user.email })
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
    include: {
      preferences: true,
      telegramConnection: true
    }
  });

  if (!user || !(await comparePassword(input.password, user.passwordHash))) {
    throw new Error("Invalid credentials");
  }

  return {
    user,
    token: signAccessToken({ sub: user.id, email: user.email })
  };
}
