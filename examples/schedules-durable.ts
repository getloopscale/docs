import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createJobStore,
  createScheduler,
  type DeliverPort,
  type RunPort,
} from "loopzero-agents/tools";

const file = join(mkdtempSync(join(tmpdir(), "schedules-durable-")), "schedules.json");

// The run port does the work of one fire. Here it is a plain function, so no model is called;
// in an app it runs the prompt on an agent (see agentRunPort).
let fires = 0;
const run: RunPort = async (prompt) => {
  fires += 1;
  const task = prompt.slice(prompt.lastIndexOf("Task:\n") + "Task:\n".length);
  // The second answer is [SILENT]: the scheduler keeps it and sends nothing.
  return { ok: true, text: fires === 2 ? "[SILENT]" : `${task} -> ${fires * 10} open` };
};
// The deliver port sends an answer to the job's target. Here it prints.
const deliver: DeliverPort = async (target, text) => {
  console.log(`  sent to ${target.platform}:${target.channelId}: ${text}`);
  return { ok: true };
};

const first = createScheduler({ store: createJobStore(file), run, deliver });
await first.add({
  id: "tickets",
  name: "Ticket count",
  cron: "@every 2s",
  prompt: "Count the open tickets.",
  target: { platform: "console", channelId: "ops" },
  createdAt: Date.now(),
});
await first.add({
  id: "digest",
  cron: "0 9 * * 1-5",
  timezone: "Europe/Lisbon",
  prompt: "Write the morning digest.",
  target: { platform: "console", channelId: "ops" },
  createdAt: Date.now(),
});
await first.start();
console.log("running for 5 seconds:");
await new Promise((resolve) => setTimeout(resolve, 5000));
console.log("outcomes:", first.runs("tickets").map((r) => r.outcome).reverse().join(", "));

console.log("pause tickets:", await first.pause("tickets"));
await first.stop();

// The jobs are in the file, so a new scheduler (a restarted process) picks them up.
const stored = JSON.parse(readFileSync(file, "utf8")) as { jobs: { id: string; paused?: boolean }[] };
console.log("in the file:", stored.jobs.map((j) => `${j.id}${j.paused ? " (paused)" : ""}`).join(", "));

const second = createScheduler({ store: createJobStore(file), run, deliver });
await second.start();
console.log("after restart:", second.list().map((j) => j.id).join(", "));
console.log("fire digest now:");
console.log("outcome:", await second.fire("digest"));
await second.stop();
