import { Tool } from "loopzero-sdk";
import {
  CanvasPluginError,
  createArtifactRouteHandlers,
  createInMemoryArtifactStore,
  defineArtifactTool,
} from "loopzero-plugin-canvas";
import { createArtifactBus } from "loopzero-plugin-canvas/server";

// One store and one bus per process.
const store = createInMemoryArtifactStore();
const bus = createArtifactBus();

// The browser side: here a subscriber that prints what a canvas panel would show.
bus.subscribe("conv-1", (artifact) => {
  console.log(`panel <- ${artifact.id} v${artifact.version} (${artifact.kind}) "${artifact.title}"`);
});

// The publish_artifact tool. With `store`, a re-published id gets the next version.
const canvasTool = defineArtifactTool({
  store,
  onPublish: async (artifact, ctx) => {
    // The tool keeps a sessionId the model put in its input. Replace it with the run's own
    // conversation (ctx.sessionId, set below), so a model cannot publish into another conversation.
    // Without a trusted conversation id, refuse rather than fall back to the input's.
    if (!ctx.sessionId) throw new Error("publish_artifact: no conversation id from the run; refusing to publish");
    const stored = await store.insert({ ...artifact, sessionId: ctx.sessionId });
    bus.emit(stored.sessionId ?? "default", stored);
    return stored;
  },
});

// The same tool as an agent tool, ready for Agent.create({ tools: [publishArtifact] }).
// ctx.threadId is the conversation the run belongs to; it becomes the artifact's sessionId.
const publishArtifact = Tool.create({
  name: canvasTool.name,
  description: canvasTool.description,
  inputSchema: canvasTool.inputSchema,
  handler: async (input, ctx) => {
    const result = await canvasTool.handler(input, { sessionId: ctx?.threadId });
    return JSON.stringify({ artifactId: result.artifactId, version: result.version });
  },
});
console.log("tool:", publishArtifact.name);

// Three calls the way a model makes them: two versions of one artifact, then a table.
const calls: unknown[] = [
  { artifact: { id: "release-plan", title: "Release plan", kind: "markdown", content: "# Plan\n\n1. Tag" } },
  { artifact: { id: "release-plan", title: "Release plan", kind: "markdown", content: "# Plan\n\n1. Test\n2. Tag" } },
  { artifact: { id: "q3", title: "Q3 numbers", kind: "table", columns: ["Month", "Users"], rows: [["July", "120"], ["August", "180"]] } },
];
for (const input of calls) {
  console.log("tool result:", await publishArtifact.handler(input as never, { threadId: "conv-1" }));
}

// Three calls the tool refuses. The SDK reports a thrown error to the model as a tool error.
// The last one is valid, names another conversation, and arrives without a run context.
const refused: unknown[] = [
  { artifact: { id: "bad-table", title: "Bad", kind: "table", columns: ["A", "B"], rows: [["only one cell"]] } },
  { artifact: { id: "logo", title: "Logo", kind: "svg", content: "<svg><script>alert(1)</script></svg>" } },
  { artifact: { id: "note", title: "Note", kind: "markdown", content: "hi", sessionId: "chosen" } },
];
for (const input of refused) {
  try {
    await canvasTool.handler(input);
  } catch (err) {
    if (err instanceof CanvasPluginError) {
      const detail = "reason" in err ? `reason=${String(err.reason)}` : `issues=${JSON.stringify((err as { issues?: unknown }).issues)}`;
      console.log(`refused: ${err.name} ${detail}`);
    } else {
      console.log(`refused: ${(err as Error).message}`);
    }
  }
}
console.log(`artifact "note" stored: ${(await store.get("note")) !== null}`);

// The REST handlers read the same store.
const routes = createArtifactRouteHandlers({ store });
const list = await routes.list(new Request("http://localhost/api/canvas/artifacts"));
const listed = (await list.json()) as { artifacts: { id: string; version: number }[] };
console.log("GET /artifacts:", list.status, listed.artifacts.map((a) => `${a.id}@v${a.version}`).sort().join(", "));
const versions = await routes.getVersions(new Request("http://localhost/api/canvas/artifacts/release-plan/versions"), { id: "release-plan" });
const history = (await versions.json()) as { versions: { version: number }[] };
console.log("GET /artifacts/release-plan/versions:", versions.status, history.versions.map((a) => a.version).join(", "));
const missing = await routes.getOne(new Request("http://localhost/api/canvas/artifacts/nope"), { id: "nope" });
console.log("GET /artifacts/nope:", missing.status, JSON.stringify(await missing.json()));
