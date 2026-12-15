import { PermissionEngine } from "loopzero-sdk";

const engine = new PermissionEngine([
  { tool: "delete_file", action: "deny" },
  { tool: /^read_/, action: "allow" },
]);

console.log("delete_file        :", engine.evaluate("delete_file"));
console.log("read_file          :", engine.evaluate("read_file"));
console.log("send_email (unmatch):", engine.evaluate("send_email"));
console.log("write_file in plan :", engine.evaluate("write_file", undefined, "plan"));
console.log("delete in bypass   :", engine.evaluate("delete_file", undefined, "bypass"));
