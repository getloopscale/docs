import { useState } from "react";
import { BotWorkReceipt } from "loopzero-ui/bot-work-receipt";

const NEWSLETTERS = ["Morning brief", "Design weekly", "Release notes", "Market digest"];

export default function Example() {
  const [undone, setUndone] = useState(false);
  return (
    <BotWorkReceipt
      className="w-full max-w-lg"
      botName="Inbox"
      summary="Archived 4 newsletters"
      time="09:14"
      items={NEWSLETTERS.map((label) => ({ id: label, label, detail: "Archived" }))}
      undone={undone}
      onUndo={() => setUndone(true)}
    />
  );
}
