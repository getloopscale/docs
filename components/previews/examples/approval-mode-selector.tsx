import { useState } from "react";
import { type ApprovalMode, ApprovalModeSelector } from "loopzero-ui/approval-mode-selector";

export default function Example() {
  const [mode, setMode] = useState<ApprovalMode>("ask");
  return <ApprovalModeSelector value={mode} onChange={setMode} />;
}
