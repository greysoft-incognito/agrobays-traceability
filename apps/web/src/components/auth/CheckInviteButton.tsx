'use client';

import { buttonClasses } from '@agrobays/ui/web';
import { Loader2, RefreshCw } from 'lucide-react';
import { useActionState, type ReactNode } from 'react';
import { checkInvite, type WaitingState } from '@/app/waiting/actions';

/** Checks whether the account has a workspace yet; `children` sits beside the button. */
export function CheckInviteButton({ children }: { children?: ReactNode }) {
  const [state, action, pending] = useActionState<WaitingState>(checkInvite, { checked: false });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <form action={action}>
          <button type="submit" disabled={pending} className={buttonClasses('primary', 'h-12')}>
            {pending ? (
              <Loader2 aria-hidden="true" size={16} className="animate-spin text-lime" />
            ) : (
              <RefreshCw aria-hidden="true" size={16} className="text-lime" />
            )}
            Check again
          </button>
        </form>
        {children}
      </div>
      {state.checked && !pending ? (
        <p role="status" className="m-0 text-[13px] font-semibold text-muted">
          No workspace yet. We will open it as soon as you are added.
        </p>
      ) : null}
    </div>
  );
}
