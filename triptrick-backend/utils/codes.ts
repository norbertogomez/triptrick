import crypto from "node:crypto";

export function generateLinkCode() {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}
