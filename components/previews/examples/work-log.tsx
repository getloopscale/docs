import { WorkLog } from "loopzero-ui/work-log";

export default function Example() {
  return (
    <WorkLog
      className="w-full max-w-sm"
      workedFor="2m 30s"
      defaultOpen
      steps={[
        "Read the repository structure",
        "Edited src/pagination.ts",
        "Ran the test suite, 12 passed",
      ]}
    />
  );
}
