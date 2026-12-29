import { useState } from "react";
import { AutopilotSwitch } from "loopzero-ui/autopilot-switch";

export default function Example() {
  const [on, setOn] = useState(true);
  return (
    <AutopilotSwitch
      className="w-full max-w-md"
      checked={on}
      onCheckedChange={setOn}
      description={
        on
          ? "Articles go out on their own. Social posts still wait for you."
          : "Everything waits for your approval."
      }
    />
  );
}
