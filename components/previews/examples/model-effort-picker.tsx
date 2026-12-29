import { useState } from "react";
import { ModelEffortPicker } from "loopzero-ui/model-effort-picker";

const MODELS = [
  { id: "claude-opus-4-8", name: "Opus 4.8", blurb: "For long and complex work" },
  { id: "claude-sonnet-4-6", name: "Sonnet 4.6", blurb: "For everyday work" },
  { id: "claude-haiku-4-5", name: "Haiku 4.5", blurb: "For quick edits" },
];

export default function Example() {
  const [model, setModel] = useState("claude-sonnet-4-6");
  const [effort, setEffort] = useState("Medium");
  return (
    <ModelEffortPicker
      models={MODELS}
      model={model}
      onModelChange={setModel}
      effort={effort}
      onEffortChange={setEffort}
    />
  );
}
