import { Task } from "loopzero-sdk";

const handle = await Task.submit(
  "custom",
  async () => {
    await new Promise((r) => setTimeout(r, 10)); // simulate background work
    return 21 * 2;
  },
  { id: "compute-answer" },
);

console.log("submitted:", handle.state);

for await (const ev of Task.subscribe(handle.id)) {
  console.log("event:    ", ev.type);
  if (ev.type === "finished" || ev.type === "errored" || ev.type === "cancelled") break;
}

const done = await Task.get(handle.id);
console.log("final:    ", done?.state, "result:", done?.result);
