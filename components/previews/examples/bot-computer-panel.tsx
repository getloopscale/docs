import { useState } from "react";
import { BotComputerPanel, type BotComputerState } from "loopzero-ui/bot-computer-panel";

export default function Example() {
  const [state, setState] = useState<BotComputerState>("off");
  return (
    <BotComputerPanel
      className="w-full max-w-lg"
      botName="Scout"
      state={state}
      onWatch={() => setState("watching")}
      onTakeOver={() => setState("person")}
      onGiveBack={() => setState("watching")}
      onStop={() => setState("off")}
    >
      <div className="grid place-items-center text-sm">Your app puts the live screen here</div>
    </BotComputerPanel>
  );
}
