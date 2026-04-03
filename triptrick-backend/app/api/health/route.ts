import { ok } from "@/lib/api";

export async function GET() {
  return ok({
    status: "ok",
    service: "triptrick-backend",
    timestamp: new Date().toISOString()
  });
}
