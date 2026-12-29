import { CodeBlock } from "loopzero-ui/code-block";

export default function Example() {
  return (
    <div className="grid w-full max-w-lg gap-4">
      <CodeBlock terminal copyable code={"pnpm install\npnpm dev"} />
      <CodeBlock copyable caption=".env.local" code="OPENROUTER_API_KEY=your-key" />
    </div>
  );
}
