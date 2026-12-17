import { guardTools, PermissionEngine, PermissionPlugin, Tool, ToolCallBlockedError } from "loopzero-sdk";
import { z } from "zod";

const refund = Tool.create({
  name: "refund_order",
  description: "Refund an order.",
  inputSchema: z.object({ orderId: z.string(), amount: z.number() }),
  handler: async ({ orderId, amount }) => `refunded ${amount} USD for ${orderId}`,
});
const closeAccount = Tool.create({
  name: "close_account",
  description: "Close a customer account.",
  inputSchema: z.object({ customerId: z.string() }),
  handler: async ({ customerId }) => `closed ${customerId}`,
});

const engine = new PermissionEngine([
  { tool: "close_account", action: "deny" },
  { tool: "refund_order", action: "ask" },
]);

// The ask gate: a policy in code here. In an app it would prompt a person.
const permissions = PermissionPlugin.create(engine, {
  canUseTool: (toolName, input) =>
    Number(input.amount) <= 50
      ? { behavior: "allow" }
      : { behavior: "deny", message: `${toolName} over 50 USD needs a manager` },
});

// guardTools runs the same pre_tool_call check the agent loop runs, around each handler.
const [guardedRefund, guardedClose] = guardTools([refund, closeAccount], [permissions], {
  agentId: "support",
});

async function attempt(label: string, call: () => unknown) {
  try {
    console.log(`${label}: ${String(await call())}`);
  } catch (error) {
    if (!(error instanceof ToolCallBlockedError)) throw error;
    console.log(`${label}: blocked (${error.pluginMessage})`);
  }
}

await attempt("refund 30", () => guardedRefund!.handler({ orderId: "A-100", amount: 30 }, {}));
await attempt("refund 80", () => guardedRefund!.handler({ orderId: "A-101", amount: 80 }, {}));
await attempt("close", () => guardedClose!.handler({ customerId: "C-7" }, {}));
