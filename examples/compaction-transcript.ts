import { setDiagnosticsSink } from "loopzero-sdk";
import {
  buildCheckpoint,
  type CompressibleMessage,
  compactTranscript,
  filterFromLatestCheckpoint,
} from "loopzero-sdk/compaction";

// A support conversation: one system prompt and five user/assistant exchanges.
const transcript: CompressibleMessage[] = [
  { role: "system", content: "You are the support bot for Acme." },
  { role: "user", content: "Order 4411 arrived damaged." },
  { role: "assistant", content: "Sorry about that. Do you want a refund or a replacement?" },
  { role: "user", content: "A replacement, same address." },
  { role: "assistant", content: "Replacement for 4411 is booked." },
  { role: "user", content: "When will it arrive?" },
  { role: "assistant", content: "Within 3 business days." },
  { role: "user", content: "Can you email me the tracking link?" },
  { role: "assistant", content: "Sent to the address on file." },
  { role: "user", content: "Thanks. One more question about returns." },
  { role: "assistant", content: "Sure, go ahead." },
];

// A summarizer that calls no model, so the output is the same on every run.
// In an application this function calls your model with `template` and `older`.
const summarize = async (older: CompressibleMessage[], template: string) => {
  console.log(`  summarize() got ${older.length} messages and a ${template.split("\n## ").length - 1}-section template`);
  return { role: "assistant" as const, content: `Summary of ${older.length} earlier messages.` };
};

const show = (messages: CompressibleMessage[]) =>
  messages.map((m, i) => `  ${i}. ${m.role}: ${m.content}`).join("\n");

console.log("keepRecent (default 6):");
console.log(show(await compactTranscript(transcript, { summarize })));

console.log("\nkeepTokens: 15:");
console.log(show(await compactTranscript(transcript, { keepTokens: 15, summarize })));

console.log("\nno summarize, keepRecent: 2 (the older messages are dropped):");
console.log(show(await compactTranscript(transcript, { keepRecent: 2 })));

const warnings: string[] = [];
setDiagnosticsSink((message) => warnings.push(message.trim()));
const failing = async (): Promise<CompressibleMessage> => {
  throw new Error("model timed out");
};
const unchanged = await compactTranscript(transcript, { summarize: failing, failSafe: true });
console.log(`\nfailSafe: ${unchanged.length} messages back, warning: ${warnings[0]}`);
setDiagnosticsSink(undefined);

const withCheckpoint = [...transcript.slice(0, 5), buildCheckpoint("Replacement booked for 4411."), ...transcript.slice(5, 7)];
console.log("\nfilterFromLatestCheckpoint:");
console.log(show(filterFromLatestCheckpoint(withCheckpoint)));
console.log("with include: \"from\":");
console.log(show(filterFromLatestCheckpoint(withCheckpoint, { include: "from" })));
