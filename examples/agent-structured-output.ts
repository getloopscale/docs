import { Agent } from "loopzero-sdk";
import { z } from "zod";

const Sentiment = z.object({
  sentiment: z.enum(["positive", "neutral", "negative"]),
  score: z.number().min(0).max(1).describe("Confidence between 0 and 1."),
  summary: z.string().describe("One short sentence summarizing the review."),
});

const agent = await Agent.create({
  apiKey: process.env.OPENROUTER_API_KEY,
  model: { id: "openai/gpt-4o-mini" },
  systemPrompt: "You analyze product reviews and return structured sentiment.",
});

const { object } = await agent.generate(
  "Review: 'The battery lasts two days and the screen is gorgeous, but it's pricey.'",
  { output: Sentiment },
);

// `object` is typed: { sentiment: "positive" | "neutral" | "negative"; score: number; summary: string }
console.log("sentiment:", object.sentiment);
console.log("score:    ", object.score);
console.log("summary:  ", object.summary);

await agent.dispose();
