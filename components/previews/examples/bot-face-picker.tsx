import { useState } from "react";
import { BotFace, type BotFaceLook } from "loopzero-ui/bot-face";
import { BotFacePicker } from "loopzero-ui/bot-face-picker";

export default function Example() {
  const [look, setLook] = useState<BotFaceLook>({ shape: "drop", color: "violet" });
  return (
    <div className="grid w-full max-w-md justify-items-center gap-6">
      <BotFace look={look} size={96} morph />
      <BotFacePicker value={look} onChange={setLook} />
    </div>
  );
}
