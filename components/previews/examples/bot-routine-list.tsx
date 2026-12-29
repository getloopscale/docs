import { useState } from "react";
import { type BotRoutine, BotRoutineList } from "loopzero-ui/bot-routine-list";

const ROUTINES: BotRoutine[] = [
  {
    id: "numbers",
    instruction: "Send me the numbers of last week, with a link to each source",
    schedule: "Every Monday at 09:00",
    startsOn: "schedule",
    lastRun: { state: "done", at: "Monday, 09:01" },
  },
  {
    id: "review",
    instruction: "Summarize the pull request and list what looks risky",
    schedule: "When a pull request opens",
    startsOn: "event",
    lastRun: { state: "failed", at: "Friday, 16:20", error: "The repository is private." },
  },
];

export default function Example() {
  const [routines, setRoutines] = useState(ROUTINES);
  const change = (id: string, patch: Partial<BotRoutine>) =>
    setRoutines((all) => all.map((one) => (one.id === id ? { ...one, ...patch } : one)));
  return (
    <BotRoutineList
      className="w-full max-w-lg"
      routines={routines}
      onRun={(id) => change(id, { lastRun: { state: "running" } })}
      onEnabledChange={(id, enabled) => change(id, { enabled })}
      onRemove={(id) => setRoutines((all) => all.filter((one) => one.id !== id))}
    />
  );
}
