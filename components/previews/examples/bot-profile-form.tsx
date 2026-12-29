import { type BotProfile, BotProfileForm } from "loopzero-ui/bot-profile-form";

const QUILL: BotProfile = {
  name: "Quill",
  role: "Turns findings into posts",
  voice: "Short and direct, first person",
  instructions: "Open with the finding. Link the source.",
  face: { shape: "drop", color: "violet" },
  enabled: true,
};

// Replace this with the request that saves the profile.
const save = (_profile: BotProfile) => new Promise((resolve) => setTimeout(resolve, 900));

export default function Example() {
  return <BotProfileForm className="w-full max-w-lg" defaultValue={QUILL} onSave={save} />;
}
