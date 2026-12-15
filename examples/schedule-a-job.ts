import { Cron } from "loopzero-sdk";

const job = await Cron.create({
  name: "daily-digest",
  cron: "0 9 * * *",                      // 09:00 every day (POSIX 5-field)
  timezone: "UTC",
  message: "Summarize yesterday's commits.",
  agent: { apiKey: "loopzero_test_cron", model: { id: "openai/gpt-4o-mini" } }, // fresh per fire
  enabled: false,                          // created disabled — the scheduler won't fire it
});

console.log("cron:    ", job.cron);
console.log("runtime: ", job.runtime);
console.log("enabled: ", job.enabled);
console.log("status:  ", job.status);

await Cron.delete(job.id);                  // clean up
