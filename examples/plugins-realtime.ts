import {
  RealtimeRuntime,
  createMemoryRealtimeProvider,
  defineRoom,
  type OutboundWireFrame,
} from "loopzero-plugin-realtime";
import { z } from "zod";

// A room: what each connection may put in its presence, and what a broadcast may carry.
const board = defineRoom({
  id: "board",
  presence: z.object({ name: z.string(), cursor: z.tuple([z.number(), z.number()]).optional() }),
  broadcast: z.object({ emoji: z.string().max(4) }),
  // Runs on every join. Here only connections with a clientId get in.
  authorize: ({ connection }) => connection.clientId !== undefined,
});

const runtime = new RealtimeRuntime({ provider: createMemoryRealtimeProvider(), rooms: [board] });

// What each connection receives, printed as "<who> got <frame>".
const show = (who: string) => (frame: OutboundWireFrame) => {
  const { type, connectionId, ...rest } = frame;
  console.log(`${who} got ${type} from ${connectionId} ${JSON.stringify(rest)}`);
};

console.log("1. Alice joins");
const alice = await runtime.handleConnection("board", { connectionId: "c-alice", clientId: "u1" }, { name: "Alice" }, show("alice"));

console.log("\n2. Bob joins");
const bob = await runtime.handleConnection("board", { connectionId: "c-bob", clientId: "u2" }, { name: "Bob" }, show("bob"));

console.log("\n3. Alice moves her cursor (a patch, merged over her presence)");
await runtime.dispatchFrame("board", "c-alice", { kind: "presence-update", patch: { cursor: [10, 20] } });

console.log("\n4. Bob broadcasts");
await runtime.dispatchFrame("board", "c-bob", { kind: "broadcast", event: "react", payload: { emoji: "👍" } });

console.log("\n5. Presence snapshot");
console.log(JSON.stringify(await runtime.getPresence("board")));

console.log("\n6. Frames the room refuses");
const attempts: Array<[string, () => Promise<unknown>]> = [
  ["broadcast that fails the schema", () => runtime.dispatchFrame("board", "c-bob", { kind: "broadcast", event: "react", payload: { emoji: "far too long" } })],
  ["presence patch that fails the schema", () => runtime.dispatchFrame("board", "c-bob", { kind: "presence-update", patch: { name: 42 } })],
  ["frame for an unknown room", () => runtime.dispatchFrame("lobby", "c-bob", { kind: "broadcast", event: "x", payload: {} })],
  ["join without a clientId", () => runtime.handleConnection("board", { connectionId: "c-eve" }, { name: "Eve" }, show("eve"))],
  ["Yjs frame to a room without storage: 'yjs'", () => runtime.dispatchFrame("board", "c-bob", { kind: "yjs-update", bytes: "AAA=" })],
];
for (const [what, attempt] of attempts) {
  try {
    await attempt();
    console.log(`${what}: accepted`);
  } catch (error) {
    const e = error as Error & { code?: string };
    console.log(`${what}: ${e.name} (${e.code})`);
  }
}

console.log("\n7. Both leave");
await alice.release();
await bob.release();
console.log(JSON.stringify(await runtime.getPresence("board")));
