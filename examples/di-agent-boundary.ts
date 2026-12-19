// Needs: an OpenAI API key in LOOPZERO_API_KEY
import { Agent } from "loopzero-sdk";
import { createAgentBoundary } from "loopzero-di-agent";

// What identifies one request. Your HTTP layer builds it from the session or the body.
interface Caller {
  name: string;
  plan: "free" | "pro";
}

// One boundary for the whole process. Each withAgent call gets a fresh agent.
const boundary = createAgentBoundary({
  factory: (caller: Caller) =>
    Agent.create({
      model: { id: "openai/gpt-4o-mini" },
      systemPrompt:
        `You answer questions for ${caller.name}, who is on the ${caller.plan} plan. ` +
        "Answer in one short sentence and address them by name.",
      // No memory summary and no registry entry for this caller. The session transcript is still written.
      memory: { enabled: false },
      local: { registry: false },
    }),
});

async function handleRequest(caller: Caller, message: string) {
  return boundary.withAgent(caller, async (agent) => {
    const run = await agent.send(message);
    const result = await run.wait(); // finish the run before withAgent disposes the agent
    // On a failed run, result.error says why (a model or network failure, for example).
    const reply = result.status === "error" ? `${result.error?.code ?? ""} ${result.error?.message ?? ""}` : result.result;
    return { agentId: agent.agentId, status: result.status, reply: String(reply ?? "") };
  });
}

// Two requests at the same time, as a server would see them.
const [ada, linus] = await Promise.all([
  handleRequest({ name: "Ada", plan: "pro" }, "Which plan am I on?"),
  handleRequest({ name: "Linus", plan: "free" }, "Which plan am I on?"),
]);

console.log("ada:  ", ada.status, "|", ada.reply);
console.log("linus:", linus.status, "|", linus.reply);
console.log("separate agents:", ada.agentId !== linus.agentId);
