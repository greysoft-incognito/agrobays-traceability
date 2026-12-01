'use client';

import { Button } from '@agrobays/ui/web';
import { CloudOff, RotateCw } from 'lucide-react';

export default function WorkspaceError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card flex flex-col items-start gap-4 p-8">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-danger-bg text-danger-ink">
        <CloudOff aria-hidden="true" size={22} />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="m-0 text-xl font-extrabold">This page could not load</h1>
        <p className="m-0 text-sm text-muted">
          The traceability service did not respond as expected. Your data is safe; try again.
        </p>
      </div>
      <Button onClick={reset} icon={<RotateCw size={17} />}>
        Try again
      </Button>
    </div>
  );
}
