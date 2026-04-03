import "dotenv/config";

import { runPipeline } from "@/jobs/pipeline";

void runPipeline()
  .then((result) => {
    console.log(JSON.stringify(result, null, 2));
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
