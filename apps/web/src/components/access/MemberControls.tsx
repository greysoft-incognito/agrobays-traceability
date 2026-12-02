'use client';

import type { AccessLevel } from '@agrobays/api-client';
import { buttonClasses, cn } from '@agrobays/ui/web';
import { ChevronDown, Loader2, Trash2 } from 'lucide-react';
import { useActionState, useRef, useState } from 'react';
import { updateMember, type MemberActionState } from '@/app/(app)/access/actions';
import { accessLevelLabels } from '@/lib/labels';

const levels = Object.entries(accessLevelLabels) as [AccessLevel, string][];

/** Access level picker and remove action for one member row; a change saves at once. */
export function MemberControls({
  id,
  name,
  level,
}: {
  id: string;
  name: string;
  level: AccessLevel;
}) {
  const [state, action, pending] = useActionState<MemberActionState, FormData>(updateMember, {
    error: null,
  });
  const [confirming, setConfirming] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  return (
    <form ref={form} action={action} className="flex min-w-0 flex-col gap-1">
      <input type="hidden" name="member" value={id} />

      {confirming ? (
        <div key="confirm" className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold">Remove {name}?</span>
          <button
            type="submit"
            name="intent"
            value="remove"
            disabled={pending}
            className={buttonClasses('danger', 'h-9 rounded-xl px-3 text-[13px]')}
          >
            {pending ? <Loader2 aria-hidden="true" size={14} className="animate-spin" /> : null}
            Remove
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className={buttonClasses('soft', 'h-9 rounded-xl px-3 text-[13px]')}
          >
            Keep
          </button>
        </div>
      ) : (
        <div key="edit" className="flex items-center gap-1.5">
          <span className="relative flex min-w-0 flex-1 items-center">
            <select
              name="access_level"
              aria-label={`Access level for ${name}`}
              defaultValue={level}
              disabled={pending}
              onChange={() => form.current?.requestSubmit()}
              className={cn(
                'h-9 w-full min-w-0 cursor-pointer appearance-none rounded-xl bg-subtle py-0 pr-8 pl-3 text-[13px] font-semibold text-ink outline-none',
                'transition-colors hover:bg-line-soft focus-visible:shadow-[0_0_0_3px_rgba(196,235,107,.6)] disabled:opacity-60',
              )}
            >
              {levels.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {pending ? (
              <Loader2
                aria-hidden="true"
                size={14}
                className="pointer-events-none absolute right-3 animate-spin text-muted"
              />
            ) : (
              <ChevronDown
                aria-hidden="true"
                size={14}
                className="pointer-events-none absolute right-3 text-muted"
              />
            )}
          </span>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label={`Remove ${name}`}
            title="Remove from workspace"
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-danger-bg hover:text-danger-ink"
          >
            <Trash2 aria-hidden="true" size={16} />
          </button>
        </div>
      )}

      {state.error ? (
        <span role="alert" className="text-xs font-semibold text-danger-ink">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
