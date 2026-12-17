import { Task } from "loopzero-sdk";

const files = ["january.csv", "february.csv", "march.csv"];

// Submit the work. Task.submit returns at once with a snapshot in state "queued".
const handle = await Task.submit(
  "custom",
  async (ctx) => {
    let rows = 0;
    for (const [index, file] of files.entries()) {
      if (ctx.signal.aborted) throw new Error("import cancelled");
      await new Promise((resolve) => setTimeout(resolve, 20)); // stands in for reading the file
      rows += 100;
      ctx.emit({ file, done: index + 1, of: files.length }); // a "progress" event
    }
    return { rows };
  },
  { id: "import-q1", meta: { requestedBy: "docs-example" } },
);
console.log("submit returned:", handle.id, handle.state);

// Watch it. The loop ends by itself after the terminal event.
for await (const event of Task.subscribe(handle.id)) {
  if (event.type === "progress") console.log("progress: ", JSON.stringify(event.payload));
  else console.log("event:    ", event.type);
}

// Read the settled handle.
const done = await Task.get(handle.id);
console.log("state:    ", done?.state);
console.log("result:   ", JSON.stringify(done?.result));
console.log("meta:     ", JSON.stringify(done?.meta));
console.log("timings:  ", done?.startedAt !== undefined && done.finishedAt !== undefined ? "startedAt and finishedAt set" : "missing");
