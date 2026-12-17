import { Tool, ToolError, permissionFloorReason } from "loopzero-sdk";
import { z } from "zod";

// What a tool's failures look like when you call the handler directly, and which calls the
// built-in floor refuses before any handler runs. Nothing here calls a model.

const refund = Tool.create({
  name: "refund",
  description: "Refund an order.",
  inputSchema: z.object({ orderId: z.number().int() }),
  handler: ({ orderId }) => {
    if (orderId === 7) throw new ToolError("Order 7 was already refunded.", { code: "already_refunded" });
    return `Refunded order ${orderId}.`;
  },
});

async function call(label: string, args: unknown) {
  try {
    console.log(`${label.padEnd(16)} ok      ${JSON.stringify(await refund.handler(args as { orderId: number }))}`);
  } catch (error) {
    const e = error as Error & { code?: string; isRetryable?: boolean };
    const issues = (error as { issues?: Array<{ path: string[]; message: string }> }).issues;
    const detail = issues ? `${issues[0]?.path.join(".")}: ${issues[0]?.message}` : e.message;
    const extra = e instanceof ToolError ? ` code=${e.code} isRetryable=${e.isRetryable}` : "";
    console.log(`${label.padEnd(16)} throws  ${e.name}${extra}: ${detail}`);
  }
}

// 1. The handler with good input, a ToolError, and input that fails the schema.
console.log("Direct calls:");
await call("orderId 12", { orderId: 12 });
await call("orderId 7", { orderId: 7 });
await call("orderId 'twelve'", { orderId: "twelve" });

// 2. The built-in floor refuses some calls before any handler runs. Test a call in advance.
console.log("\nFloor checks:");
const probes: Array<[string, Record<string, unknown>]> = [
  ["write_note", { path: "notes/today.md" }],
  ["write_note", { path: ".loopzero/config.json" }],
  ["run_shell", { command: "rm -rf /" }],
  ["run_shell", { command: "rm -rf ./build" }],
];
for (const [tool, args] of probes) {
  const reason = permissionFloorReason(tool, args, { cwd: "/work/app" });
  console.log(`${tool} ${JSON.stringify(args)} -> ${reason === undefined ? "allowed" : reason.slice(0, 60) + "..."}`);
}
