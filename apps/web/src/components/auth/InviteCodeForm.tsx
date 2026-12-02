import { ArrowRight, Ticket } from 'lucide-react';
import { routes } from '@/lib/routes';

/** Sends a typed invite code back to the sign-up page, which checks it. */
export function InviteCodeForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action={routes.signUp} className="flex flex-col gap-2">
      <label htmlFor="invite-code" className="text-[13px] font-semibold text-ink-soft">
        Invite code
      </label>
      <div className="flex h-14 items-center gap-3 rounded-2xl bg-subtle pr-2 pl-4 text-muted transition-shadow focus-within:bg-surface focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]">
        <Ticket aria-hidden="true" size={18} />
        <input
          id="invite-code"
          name="invite"
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          defaultValue={defaultValue}
          placeholder="KTN4Q-W7RZP"
          className="h-full min-w-0 flex-1 border-0 bg-transparent font-mono text-[15px] font-semibold tracking-[0.08em] text-ink uppercase outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-label placeholder:normal-case"
        />
        <button
          type="submit"
          aria-label="Use invite code"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-lime transition-colors hover:bg-forest-soft"
        >
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </form>
  );
}
