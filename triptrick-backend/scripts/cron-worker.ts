import "dotenv/config";

import cron from "node-cron";

import { env } from "@/lib/env";
import { runPipeline } from "@/jobs/pipeline";

async function execute() {
  const result = await runPipeline();
  console.log(`[cron] pipeline result: ${JSON.stringify(result)}`);
}

cron.schedule(env.CRON_EXPRESSION, () => {
  void execute();
});

console.log(`[cron] worker started with schedule ${env.CRON_EXPRESSION}`);
void execute();
