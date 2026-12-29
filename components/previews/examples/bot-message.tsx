import { BotMessage } from "loopzero-ui/bot-message";

const message = (id: string, text: string) => ({
  id,
  role: "assistant" as const,
  parts: [{ type: "text" as const, text }],
});

export default function Example() {
  return (
    <div className="grid w-full max-w-lg gap-6">
      <BotMessage
        variant="bubble"
        name="Gauge"
        origin={{ kind: "routine", name: "Monday numbers" }}
        time="09:00"
        message={message("1", "Signups grew from 40 to 52 since last Monday.")}
      />
      <BotMessage
        variant="bubble"
        name="Quill"
        origin={{ kind: "bot", name: "Gauge" }}
        time="09:02"
        message={message("2", "I wrote a short post about it. Do you want to read it first?")}
      />
    </div>
  );
}
