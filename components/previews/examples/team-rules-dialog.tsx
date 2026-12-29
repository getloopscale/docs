import { useState } from "react";
import { AutopilotSwitch } from "loopzero-ui/autopilot-switch";
import { Button } from "loopzero-ui/button";
import { TeamRulesDialog } from "loopzero-ui/team-rules-dialog";

const ORIGINAL = "Cite the source of every number.\nAsk before you publish.";

export default function Example() {
  const [open, setOpen] = useState(false);
  const [autopilot, setAutopilot] = useState(false);
  const [rules, setRules] = useState(`${ORIGINAL}\nWrite in British English.`);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Team rules</Button>
      <TeamRulesDialog
        open={open}
        onOpenChange={setOpen}
        rules={rules}
        originalRules={ORIGINAL}
        onSave={setRules}
      >
        <AutopilotSwitch
          checked={autopilot}
          onCheckedChange={setAutopilot}
          description="Articles go out on their own. Social posts still wait for you."
        />
      </TeamRulesDialog>
    </>
  );
}
