import { useState } from "react";
import { Button } from "loopzero-ui/button";
import { TaskHeader } from "loopzero-ui/task-header";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid w-full max-w-lg gap-2">
      <TaskHeader
        title="Organize the screenshots"
        status="running"
        expanded={open}
        onToggle={() => setOpen(!open)}
        actions={
          <Button size="sm" variant="ghost">
            Stop
          </Button>
        }
      />
      {open ? <p className="px-4 text-sm">Started at 09:12 in ~/Downloads</p> : null}
    </div>
  );
}
