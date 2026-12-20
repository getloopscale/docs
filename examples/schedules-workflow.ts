import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Cron, Task } from "loopzero-sdk";
import { fn, Workflow } from "loopzero-sdk/workflow";

// A folder with three files for the job to count.
const inbox = mkdtempSync(join(tmpdir(), "schedules-inbox-"));
for (const name of ["a.txt", "b.txt", "c.txt"]) writeFileSync(join(inbox, name), name);
const report = join(inbox, "report.json");

// The work: count the files and write the report. Cron keeps no output, so the step delivers it.
const countFiles = Workflow.create({ name: "count-files" })
  .then(
    fn("count", (input: { dir: string }) => {
      const files = readdirSync(input.dir).filter((name) => name.endsWith(".txt")).length;
      writeFileSync(report, JSON.stringify({ files }));
      return { files };
    }),
  )
  .commit();

const job = await Cron.create({
  name: "count-inbox",
  cron: "* * * * *", // every minute
  workflow: countFiles,
  inputData: { dir: inbox },
});
console.log(`job: ${job.name}, runtime ${job.runtime}, status ${job.status}`);

// Cron.run fires the job now, outside the schedule, and returns the finished workflow run.
const manual = await Cron.run(job.id);
console.log(`manual run: ${manual.status}`);

// The scheduler fires the job at the start of the next minute. A fire the task registry accepts
// is a task of kind "cron"; if submission fails, the job runs directly and no task records it.
await Cron.start();
console.log("scheduler running:", (await Cron.status()).running);
console.log("waiting for the next minute...");

let fired = (await Task.list({ kind: "cron" }))[0];
while (fired === undefined) {
  await new Promise((resolve) => setTimeout(resolve, 500));
  fired = (await Task.list({ kind: "cron" }))[0];
}
for await (const event of Task.subscribe(fired.id)) {
  if (event.type === "finished" || event.type === "errored" || event.type === "cancelled") break;
}
const settled = await Task.get(fired.id);
const result = settled?.result as { status: string } | undefined;
console.log(`scheduled fire: task ${settled?.state}, workflow ${result?.status}`);
console.log(`task id is cron-<job id>-<fire time>: ${fired.id.startsWith(`cron-${job.id}-`)}`);
console.log("report:", readFileSync(report, "utf8"));

// Stop the scheduler, or its timers keep the process alive.
await Cron.stop();
await Cron.delete(job.id);
console.log("jobs left:", (await Cron.list()).items.length);
