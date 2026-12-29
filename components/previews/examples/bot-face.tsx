import { BotFace, botFaceFor, botFaceForDepartment } from "loopzero-ui/bot-face";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <BotFace look={{ shape: "heart", color: "pink", item: "search" }} mood="thinking" size={72} />
      <BotFace look={{ shape: "drop", color: "violet", hair: "flame" }} mood="waiting" size={72} />
      <BotFace look={botFaceForDepartment("engineering", "patch")} size={72} />
      <BotFace look={botFaceFor("gauge")} mood="asleep" size={72} label="Gauge is off" />
    </div>
  );
}
