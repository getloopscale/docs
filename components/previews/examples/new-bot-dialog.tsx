import { useState } from "react";
import { Button } from "loopzero-ui/button";
import { type BotTemplate, NewBotDialog, type NewBotRequest } from "loopzero-ui/new-bot-dialog";

const TEMPLATES: BotTemplate[] = [
  {
    id: "scout",
    name: "Scout",
    role: "Watches the market for news",
    face: { shape: "heart", color: "pink", item: "search" },
  },
  {
    id: "quill",
    name: "Quill",
    role: "Turns findings into posts",
    face: { shape: "drop", color: "violet", item: "pen" },
  },
];

// Replace this with the request that creates the bot.
const create = (_request: NewBotRequest) => new Promise((resolve) => setTimeout(resolve, 900));

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>New bot</Button>
      <NewBotDialog open={open} onOpenChange={setOpen} onCreate={create} templates={TEMPLATES} />
    </>
  );
}
