import { useState } from "react";
import { BotRoster, type BotSummary } from "loopzero-ui/bot-roster";

const BOTS: BotSummary[] = [
  {
    handle: "scout",
    name: "Scout",
    face: { shape: "heart", color: "pink", item: "search" },
    mood: "thinking",
    lastMessage: "Reading 12 sources",
    lastMessageAt: "09:12",
    unread: 2,
  },
  {
    handle: "quill",
    name: "Quill",
    face: { shape: "drop", color: "violet", item: "pen" },
    mood: "waiting",
    lastMessage: "The draft is ready for you",
    lastMessageAt: "08:40",
  },
  { handle: "gauge", name: "Gauge", role: "Reads the numbers every Monday", enabled: false },
];

export default function Example() {
  const [active, setActive] = useState("quill");
  return (
    <BotRoster className="w-80 max-w-full" bots={BOTS} activeHandle={active} onSelect={setActive} />
  );
}
