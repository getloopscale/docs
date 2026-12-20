// <LoopZeroForm> end to end in Node: a real action served by LoopZero's action executor, the form
// rendered into jsdom, and four submits. No model, no browser: jsdom stands in for the page.
import { createServer } from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import { parse } from "devalue";
import { action } from "loopzero/server/define";
import { ActionInputError, executeAction } from "loopzero/server/http";
import { z } from "zod";

// ---- server/actions/schemas/save-note.ts ----
const schema = z.object({
  title: z.string().min(1, "Give the note a title"),
  body: z.string().max(280, "Keep it under 280 characters"),
});

// ---- server/actions/save-note.ts ----
// `.input()` is typed against the zod that loopzero itself depends on. Usually `.input(schema)`
// type-checks as is. The cast through `unknown` below is only a workaround for when your editor
// reports the two zod schema types as incompatible (for example mismatched zod versions).
type ActionSchema = Parameters<ReturnType<typeof action>["input"]>[0];
const saveNote = action()
  .input(schema as unknown as ActionSchema)
  .handler(async ({ input: raw }) => {
    const input = raw as z.infer<typeof schema>;
    // A rule only the server can check: report it on the field, like a schema error.
    if (input.title === "Groceries") {
      throw new ActionInputError([{ path: ["title"], message: "You already have a note called Groceries" }]);
    }
    if (input.title === "Crash") throw new Error("disk full"); // any other failure
    return { id: "note-1", title: input.title };
  })
  .build();

// ---- what the Node server does with that file ----
let requests = 0;
const server = createServer((req, res) => {
  requests++;
  void executeAction("save-note.ts", "saveNote", req, res, async () => ({ saveNote }), undefined, "req-1");
});
await new Promise<void>((resolve) => server.listen(0, resolve));
const url = `http://localhost:${(server.address() as AddressInfo).port}/api/__actions/save-note/saveNote`;

// ---- what @loopzero/actions generates for the browser: a callable that resolves { data, error } ----
async function callSaveNote(input: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "x-loopzero-action": "1", "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) return { data: undefined, error: await res.json() };
  return { data: parse(await res.text()) as { id: string; title: string }, error: undefined };
}
const actions = { saveNote: Object.assign(callSaveNote, { __zodSchema: schema }) };

// ---- a page, in jsdom ----
// jsdom ships no types, so it is loaded with require and given the small shape this file uses.
const { JSDOM } = createRequire(import.meta.url)("jsdom") as {
  JSDOM: new (html: string, options: { url: string }) => { window: Window & typeof globalThis };
};
const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: "http://localhost/" });
Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
// React and react-dom are resolved from the plugin's folder, the same way the plugin resolves them.
// In a plain app, `import { act } from "react"` is the same thing.
const requireNearPlugin = createRequire(import.meta.resolve("loopzero-plugin-forms"));
const { act, createElement: h } = requireNearPlugin("react") as typeof import("react");
const { createRoot } = requireNearPlugin("react-dom/client") as typeof import("react-dom/client");
const { LoopZeroForm, useLoopZeroField, useLoopZeroFormState } = await import("loopzero-plugin-forms");

function Field({ name }: { name: string }) {
  const field = useLoopZeroField(name);
  return h("label", null,
    h("input", { ...field.register, "data-name": name }),
    field.error && h("span", { role: "alert" }, `${name}: ${field.error.message} (type ${field.error.type})`));
}
function Status() {
  const { isSuccess, data, error } = useLoopZeroFormState();
  if (isSuccess) return h("p", { role: "status" }, `saved ${JSON.stringify(data)}`);
  if (error) return h("p", { role: "status" }, `error ${error.code} ${error.status} "${error.message}", fields ${JSON.stringify(error.fields)}`);
  return null;
}

const root = createRoot(document.getElementById("root")!);
await act(async () => {
  root.render(h(LoopZeroForm, {
    action: actions.saveNote,
    defaultValues: { title: "", body: "" },
    onSuccess: (data) => console.log("  onSuccess:", JSON.stringify(data)),
    children: [h(Field, { key: "title", name: "title" }), h(Field, { key: "body", name: "body" }), h(Status, { key: "status" })],
  }));
});

// The form rethrows an error that has no field map out of its submit handler, and nothing in the
// package catches it. Here it shows up as Node's unhandledRejection.
process.on("unhandledRejection", (err) => console.log(`  unhandled rejection: ${(err as Error).name} ${(err as Error).message}`));

function type(name: string, value: string) {
  const input = document.querySelector<HTMLInputElement>(`input[data-name="${name}"]`)!;
  Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
}

for (const [title, body] of [["", "x".repeat(300)], ["Groceries", "Milk, eggs"], ["Crash", "Milk, eggs"], ["Trip", "Pack the tent"]]) {
  const before = requests;
  console.log(`submit title=${JSON.stringify(title)}`);
  await act(async () => {
    type("title", title);
    type("body", body);
  });
  await act(async () => {
    document.querySelector("form")!.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 300));
  });
  console.log(`  requests sent: ${requests - before}`);
  for (const node of document.querySelectorAll("[role=alert], [role=status]")) console.log(`  ${node.textContent}`);
}

await act(async () => root.unmount());
server.close();
