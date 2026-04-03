import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";

import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";

type AuthTokenPayload = {
  sub: string;
  email: string;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function signAccessToken(payload: AuthTokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: "7d"
  });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
}

export async function requireUser(request: NextRequest) {
  const header = request.headers.get("authorization");

  if (!header?.startsWith("Bearer ")) {
    return null;
  }

  try {
    const token = header.replace("Bearer ", "").trim();
    const payload = verifyAccessToken(token);

    return prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        preferences: true,
        telegramConnection: true
      }
    });
  } catch {
    return null;
  }
}
