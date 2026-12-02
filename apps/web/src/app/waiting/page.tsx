import { buttonClasses } from '@agrobays/ui/web';
import { LogOut, MailCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { logout } from '@/app/login/actions';
import { AuthShell } from '@/components/auth/AuthShell';
import { CheckInviteButton } from '@/components/auth/CheckInviteButton';

export const metadata: Metadata = { title: 'Waiting for an invite' };

/** Where signed-in people land while their account belongs to no active workspace. */
export default function WaitingPage() {
  return (
    <AuthShell>
      <div className="flex flex-col items-start gap-4">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-lime text-forest">
          <MailCheck aria-hidden="true" size={24} />
        </span>
        <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">Waiting for an invite</h2>
        <p className="m-0 text-sm leading-relaxed text-muted">
          You are signed in, but your account is not part of an active workspace yet. Ask the admin
          of the workspace you work with to add the email you signed up with. Once they do, check
          again to open it.
        </p>
      </div>
      <CheckInviteButton>
        <form action={logout}>
          <button type="submit" className={buttonClasses('soft', 'h-12')}>
            <LogOut aria-hidden="true" size={16} />
            Sign out
          </button>
        </form>
      </CheckInviteButton>
    </AuthShell>
  );
}
