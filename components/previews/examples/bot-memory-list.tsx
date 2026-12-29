import { useState } from "react";
import { type BotMemory, BotMemoryList } from "loopzero-ui/bot-memory-list";

const MEMORIES: BotMemory[] = [
  {
    id: "voice",
    text: "Posts are short and in the first person.",
    source: "Conversation about the launch",
    learnedAt: "12 Dec",
  },
  { id: "friday", text: "Ask before publishing on a Friday.", learnedAt: "9 Dec" },
];

export default function Example() {
  const [memories, setMemories] = useState(MEMORIES);
  return (
    <BotMemoryList
      className="w-full max-w-lg"
      memories={memories}
      onEdit={(id, text) =>
        setMemories((all) => all.map((one) => (one.id === id ? { ...one, text } : one)))
      }
      onForget={(id) => setMemories((all) => all.filter((one) => one.id !== id))}
    />
  );
}
