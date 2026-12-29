import { useState } from "react";
import { botFaceForDepartment } from "loopzero-ui/bot-face";
import { BotGallery, type GalleryBot } from "loopzero-ui/bot-gallery";

const BOTS: GalleryBot[] = [
  {
    id: "patch",
    name: "Patch",
    role: "Reproduces bug reports and opens a pull request with the fix",
    category: "Engineering",
    face: botFaceForDepartment("engineering", "patch"),
  },
  {
    id: "quill",
    name: "Quill",
    role: "Turns findings into posts in your voice",
    category: "Marketing",
    face: botFaceForDepartment("marketing", "quill"),
  },
  {
    id: "tally",
    name: "Tally",
    role: "Files receipts and closes the monthly report",
    category: "Finance",
    face: botFaceForDepartment("finance", "tally"),
  },
];

export default function Example() {
  const [team, setTeam] = useState(["quill"]);
  return (
    <BotGallery
      className="w-full"
      bots={BOTS.map((bot) => ({ ...bot, added: team.includes(bot.id) }))}
      onAdd={(id) => setTeam((ids) => [...ids, id])}
    />
  );
}
