import { useState } from "react";
import { ApprovalCard } from "loopzero-ui/approval-card";
import { botFaceFor } from "loopzero-ui/bot-face";
import { BotMessage } from "loopzero-ui/bot-message";
import { BotRoster, type BotSummary } from "loopzero-ui/bot-roster";
import { BotWorkReceipt } from "loopzero-ui/bot-work-receipt";

const QUILL = botFaceFor("quill");

type Answer = "waiting" | "published" | "declined";

const LAST_MESSAGE: Record<Answer, string> = {
  waiting: "Can I publish the post?",
  published: "The post is out",
  declined: "I kept the post as a draft",
};

export default function Example() {
  const [answer, setAnswer] = useState<Answer>("waiting");
  const [active, setActive] = useState("quill");
  const team: BotSummary[] = [
    {
      handle: "quill",
      name: "Quill",
      face: QUILL,
      mood: answer === "waiting" ? "waiting" : "idle",
      lastMessage: LAST_MESSAGE[answer],
    },
    { handle: "gauge", name: "Gauge", role: "Reads the numbers every Monday" },
  ];
  return (
    <div className="grid w-full gap-6 md:grid-cols-[14rem_1fr]">
      <BotRoster bots={team} activeHandle={active} onSelect={setActive} />
      {active === "quill" ? (
        <div className="grid content-start gap-4">
          <BotMessage
            variant="bubble"
            name="Quill"
            face={QUILL}
            time="09:14"
            message={{
              id: "draft",
              role: "assistant",
              parts: [{ type: "text", text: "The post about the new importer is ready." }],
            }}
          />
          {answer === "waiting" ? (
            <ApprovalCard
              title="Publish the post?"
              request="blog/new-importer"
              description="It goes live on the blog."
              onApprove={() => setAnswer("published")}
              onDeny={() => setAnswer("declined")}
            />
          ) : null}
          {answer === "published" ? (
            <BotWorkReceipt
              botName="Quill"
              summary="Published 1 post"
              onUndo={() => setAnswer("waiting")}
            />
          ) : null}
        </div>
      ) : (
        <p className="text-sm">Gauge has not said anything yet.</p>
      )}
    </div>
  );
}
