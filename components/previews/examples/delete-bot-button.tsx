import { DeleteBotButton } from "loopzero-ui/delete-bot-button";

// Replace this with the request that deletes the bot.
const remove = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function Example() {
  return <DeleteBotButton botName="Quill" onDelete={remove} />;
}
