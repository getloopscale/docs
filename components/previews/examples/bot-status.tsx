import { BotStatus } from "loopzero-ui/bot-status";

export default function Example() {
  return (
    <div className="grid w-full max-w-sm justify-items-start gap-5">
      <BotStatus name="Scout" mood="thinking" detail="Reading 12 sources" />
      <BotStatus variant="badge" name="Quill" mood="waiting" />
      <BotStatus
        variant="card"
        className="w-full"
        name="Gauge"
        mood="error"
        detail="The analytics account signed out"
      />
    </div>
  );
}
