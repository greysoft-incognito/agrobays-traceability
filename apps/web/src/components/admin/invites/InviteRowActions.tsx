'use client';

import { buttonClasses, cn } from '@agrobays/ui/web';
import { Ban, Loader2, RotateCw } from 'lucide-react';
import { useActionState, useState } from 'react';
import {
  resendInvite,
  revokeInvite,
  type InviteActionState,
} from '@/app/(app)/admin/invites/actions';

const small = 'h-9 rounded-xl px-3 text-[13px]';

/** Resend and withdraw for one active invite; withdrawing asks first. */
export function InviteRowActions({ id, resendable }: { id: number; resendable: boolean }) {
  const [resent, resend, resending] = useActionState<InviteActionState, FormData>(resendInvite, {
    error: null,
    done: null,
  });
  const [revoked, revoke, revoking] = useActionState<InviteActionState, FormData>(revokeInvite, {
    error: null,
    done: null,
  });
  const [confirming, setConfirming] = useState(false);
  const error = resent.error ?? revoked.error;

  return (
    <div className="flex flex-col items-end gap-1">
      {confirming ? (
        <form action={revoke} className="flex items-center gap-2">
          <input type="hidden" name="id" value={id} />
          <span className="text-[13px] font-semibold">Withdraw?</span>
          <button type="submit" disabled={revoking} className={buttonClasses('danger', small)}>
            {revoking ? <Loader2 aria-hidden="true" size={14} className="animate-spin" /> : null}
            Withdraw
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className={buttonClasses('soft', small)}
          >
            Keep
          </button>
        </form>
      ) : (
        <div className="flex items-center gap-1.5">
          {resendable ? (
            <form action={resend}>
              <input type="hidden" name="id" value={id} />
              <button
                type="submit"
                disabled={resending}
                className={cn(buttonClasses('soft', small), resent.done && 'bg-lime text-forest')}
              >
                {resending ? (
                  <Loader2 aria-hidden="true" size={14} className="animate-spin" />
                ) : (
                  <RotateCw aria-hidden="true" size={14} />
                )}
                {resent.done ?? 'Resend'}
              </button>
            </form>
          ) : null}
          <button
            type="button"
            onClick={() => setConfirming(true)}
            aria-label="Withdraw invite"
            title="Withdraw invite"
            className="flex size-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-danger-bg hover:text-danger-ink"
          >
            <Ban aria-hidden="true" size={16} />
          </button>
        </div>
      )}
      {error ? <span className="text-xs font-semibold text-danger-ink">{error}</span> : null}
    </div>
  );
}
