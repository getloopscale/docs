import { useState } from "react";
import { CodeReviewPanel, type ReviewFile } from "loopzero-ui/code-review-panel";

const FILES: ReviewFile[] = [
  {
    path: "src/pagination.ts",
    additions: 1,
    deletions: 1,
    diff: `@@ -12,3 +12,3 @@
 export function pageCount(total: number, size: number) {
-  return Math.floor(total / size);
+  return Math.ceil(total / size);
 }`,
  },
  {
    path: "src/pagination.test.ts",
    additions: 3,
    deletions: 0,
    diff: `@@ -4,0 +5,3 @@
+it("counts the last page when it is not full", () => {
+  expect(pageCount(21, 10)).toBe(3);
+});`,
  },
];

export default function Example() {
  const [path, setPath] = useState<string | null>(null);
  return (
    <CodeReviewPanel
      className="h-80"
      files={FILES}
      selectedPath={path}
      onSelect={setPath}
      onCommit={() => new Promise((resolve) => setTimeout(resolve, 900))}
    />
  );
}
