import { Scorers } from "loopzero-sdk/eval";
import { startScriptedModelServer } from "loopzero-sdk/testing";

// A scripted judge: each request takes the next reply. A real judge is a model you name in `model`.
const judge = await startScriptedModelServer({
  steps: [
    { text: 'Here you go: {"score": 0.8, "reason": "Polite, but does not use the name."}' },
    { text: '{"reason": "Polite.", "score": 1}' },
    { text: '{"verdicts": [{"id": "greets", "pass": true}, {"id": "uses-name", "pass": false}]}' },
  ],
});

const polite = Scorers.llmJudge({
  criteria: "The reply is polite and addresses the user by name.",
  model: judge.model,
  apiKey: "test",
});
console.log("llmJudge:          ", await polite.score("Hello! How can I help?", undefined));
console.log("llmJudge, reordered:", await polite.score("Hello! How can I help?", undefined));

const rubric = Scorers.rubric({
  model: judge.model,
  apiKey: "test",
  items: [
    { id: "greets", description: "Opens with a greeting." },
    { id: "uses-name", description: "Addresses the user by name.", weight: 3 },
  ],
});
console.log("rubric:            ", await rubric.score("Hello! How can I help?", undefined));

console.log("\nWhat the judge was asked first:\n" + String(judge.requests[0]?.messages.at(-1)?.content));

judge.assertConsumed();
await judge.close();
