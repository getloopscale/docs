import { Task, type TaskWorkFn } from "loopzero-sdk";

// One slot, so a second task has to wait in the queue.
Task.configure({ maxConcurrent: 1 });

// Work that stops as soon as its signal aborts.
const stopsOnCancel: TaskWorkFn<string> = (ctx) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve("finished"), 5_000);
    ctx.signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new Error("stopped"));
    }, { once: true });
  });

await Task.submit("custom", stopsOnCancel, { id: "long-job" });

// The slot is taken, so this submit waits. Do not await it yet.
let queuedWorkRan = false;
const waiting = Task.submit("custom", () => { queuedWorkRan = true; return "ran"; }, { id: "waiting-job" });
await new Promise((resolve) => setTimeout(resolve, 10));

console.log("waiting-job is", (await Task.get("waiting-job"))?.state);
console.log("cancel waiting-job:", JSON.stringify(await Task.cancel("waiting-job", "not needed")));
const cancelledWhileQueued = await Task.get("waiting-job");
console.log("  now:", cancelledWhileQueued?.state, "reason:", cancelledWhileQueued?.cancelReason);

console.log("cancel long-job:   ", JSON.stringify(await Task.cancel("long-job")));
console.log("  right after cancel:", (await Task.get("long-job"))?.state);
for await (const event of Task.subscribe("long-job")) {
  if (event.type === "cancelled") console.log("  event: cancelled");
}
console.log("  after the work settled:", (await Task.get("long-job"))?.state);

await waiting;
console.log("waiting-job work ran:", queuedWorkRan);

// Work that ignores its signal runs to the end, and its result is dropped.
let ignoredWorkFinished = false;
await Task.submit("custom", async () => {
  await new Promise((resolve) => setTimeout(resolve, 50));
  ignoredWorkFinished = true;
  return "computed anyway";
}, { id: "ignores-signal" });
await new Promise((resolve) => setTimeout(resolve, 10));
console.log("ignores-signal is", (await Task.get("ignores-signal"))?.state);
console.log("cancel ignores-signal:", JSON.stringify(await Task.cancel("ignores-signal")));
for await (const _event of Task.subscribe("ignores-signal")) { /* wait for the end */ }
const ignored = await Task.get("ignores-signal");
console.log("  work finished:", ignoredWorkFinished, "state:", ignored?.state, "result:", JSON.stringify(ignored?.result));

// Cancel is idempotent and never throws.
console.log("cancel again:  ", JSON.stringify(await Task.cancel("long-job")));
console.log("cancel unknown:", JSON.stringify(await Task.cancel("no-such-task")));

// A signal that is already aborted: the task is cancelled at submit and its work never runs.
const controller = new AbortController();
controller.abort(new Error("user left the page"));
const skipped = await Task.submit("custom", () => "never", { id: "pre-aborted", signal: controller.signal });
console.log("pre-aborted submit returned:", skipped.state);
for await (const event of Task.subscribe("pre-aborted")) {
  if (event.type === "cancelled") console.log("  cancelled event reason:", event.reason);
}
