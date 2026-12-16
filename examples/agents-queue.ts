import { Agent, Tool, type QueueMode } from "loopzero-sdk";
import { startScriptedModelServer } from "loopzero-sdk/testing";
import { z } from "zod";

// Each pass: a turn starts and its tool waits. Two more messages arrive while it waits.
for (const queueMode of ["followup", "steer", "collect"] satisfies QueueMode[]) {
  const model = await startScriptedModelServer({
    steps: [
      { toolCalls: [{ name: "search_flights", input: { to: "Oslo" } }] },
      { text: "reply 1" },
      { text: "reply 2" },
      { text: "reply 3" },
    ],
  });
  let toolStarted!: () => void;
  const started = new Promise<void>((resolve) => (toolStarted = resolve));
  let finishTool!: () => void;
  const search = Tool.create({
    name: "search_flights",
    description: "Search flights.",
    inputSchema: z.object({ to: z.string() }),
    handler: () =>
      new Promise<string>((resolve) => {
        finishTool = () => resolve("3 flights found");
        toolStarted();
      }),
  });
  const agent = await Agent.create({ apiKey: "test", model: model.model, tools: [search] });

  const first = await agent.send("Find me a flight to Oslo.");
  await started;
  // Do not await these yet: a followup or collect send resolves only when the running turn ends.
  let sendsResolved = 0;
  const count = <T,>(promise: Promise<T>) => promise.then((value) => (sendsResolved++, value));
  const secondSend = count(agent.send("Only direct flights.", { queueMode }));
  const thirdSend = count(agent.send("Morning departures.", { queueMode }));
  await new Promise((resolve) => setTimeout(resolve, 50));
  const resolvedEarly = sendsResolved;
  finishTool();
  const [second, third] = await Promise.all([secondSend, thirdSend]);
  const results = await Promise.all([first.wait(), second.wait(), third.wait()]);

  console.log(`${queueMode}:`);
  console.log("  sends resolved while the first turn ran:", resolvedEarly);
  console.log("  runs:", second.id === first.id ? "2nd joined the 1st" : "2nd is its own run", "|",
    third.id === second.id ? "3rd shares the 2nd's run" : "3rd is its own run");
  console.log("  replies:", results.map((r) => r.result).join(" / "));
  model.requests.forEach((request, i) => {
    const users = request.messages.filter((m) => m.role === "user").map((m) => JSON.stringify(m.content));
    console.log(`  request ${i + 1} user messages: ${users.join(", ")}`);
  });
  await agent.dispose();
  await model.close();
}
