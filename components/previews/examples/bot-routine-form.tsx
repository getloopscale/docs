import { BotRoutineForm, type NewBotRoutine } from "loopzero-ui/bot-routine-form";

// Replace this with the request that saves the routine.
const add = (_routine: NewBotRoutine) => new Promise((resolve) => setTimeout(resolve, 900));

export default function Example() {
  return <BotRoutineForm className="w-full max-w-lg" onAdd={add} />;
}
