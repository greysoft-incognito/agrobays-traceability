import type { InviteLookup } from '@agrobays/api-client';
import { buttonClasses } from '@agrobays/ui/web';
import { Building2, CalendarClock, LockKeyhole, MailCheck, TicketX } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { InviteCodeForm } from '@/components/auth/InviteCodeForm';
import { SignUpForm } from '@/components/auth/SignUpForm';
import { guestApi } from '@/lib/api';
import { dayDate } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Create an account' };

export default function SignUpPage({ searchParams }: PageProps<'/signup'>) {
  return (
    <AuthShell>
      <Suspense fallback={<div className="skeleton h-[480px]" />}>
        <SignUp searchParams={searchParams} />
      </Suspense>
      <p className="m-0 text-center text-[13px] text-muted">
        Already have an account?{' '}
        <Link href={routes.login} className="font-semibold text-forest-soft hover:text-forest">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

async function SignUp({ searchParams }: Pick<PageProps<'/signup'>, 'searchParams'>) {
  await connection();

  const query = await searchParams;
  const code = typeof query.invite === 'string' ? query.invite.trim() : '';

  if (code) {
    const invite = await guestApi()
      .auth.invite(code)
      .catch(() => null);

    return invite ? <Invited invite={invite} /> : <InvalidInvite code={code} />;
  }

  const { open } = await guestApi()
    .auth.registrationStatus()
    .catch(() => ({ open: false }));

  if (!open) {
    return (
      <>
        <div className="flex flex-col items-start gap-4">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-subtle text-forest">
            <LockKeyhole aria-hidden="true" size={24} />
          </span>
          <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">
            Sign-ups are by invite
          </h2>
          <p className="m-0 text-sm leading-relaxed text-muted">
            Open the link in your invite email, or enter the invite code you were given.
          </p>
        </div>
        <InviteCodeForm />
      </>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">Create an account</h2>
        <p className="m-0 text-sm text-muted">
          A workspace admin adds you to their workspace once your account exists.
        </p>
      </div>
      <SignUpForm />
      <details className="group rounded-2xl bg-subtle/60 px-4 py-3 open:pb-4">
        <summary className="cursor-pointer text-[13px] font-semibold text-forest-soft marker:text-label">
          Have an invite code?
        </summary>
        <div className="mt-3">
          <InviteCodeForm />
        </div>
      </details>
    </>
  );
}

function Invited({ invite }: { invite: InviteLookup }) {
  return (
    <>
      <div className="flex flex-col gap-3">
        <span className="flex w-fit items-center gap-2 rounded-full bg-lime px-3 py-1 text-xs font-bold tracking-wide text-forest uppercase">
          <MailCheck aria-hidden="true" size={14} />
          You are invited
        </span>
        <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">Create your account</h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-muted">
          {invite.workspace ? (
            <span className="flex items-center gap-1.5">
              <Building2 aria-hidden="true" size={14} className="text-forest-soft" />
              Joins <strong className="font-semibold text-ink">{invite.workspace}</strong>
            </span>
          ) : null}
          {invite.expires_at ? (
            <span className="flex items-center gap-1.5">
              <CalendarClock aria-hidden="true" size={14} className="text-forest-soft" />
              Invite valid until {dayDate(invite.expires_at)}
            </span>
          ) : null}
        </div>
      </div>
      <SignUpForm invite={{ code: invite.code, email: invite.email }} />
    </>
  );
}

function InvalidInvite({ code }: { code: string }) {
  return (
    <>
      <div className="flex flex-col items-start gap-4">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-danger-bg text-danger-ink">
          <TicketX aria-hidden="true" size={24} />
        </span>
        <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">
          This invite does not work
        </h2>
        <p className="m-0 text-sm leading-relaxed text-muted">
          It may have expired, been used up or been withdrawn. Check the code, or ask whoever
          invited you for a new one.
        </p>
      </div>
      <InviteCodeForm defaultValue={code} />
      <Link href={routes.login} className={buttonClasses('soft', 'h-12 w-fit')}>
        Go to sign in
      </Link>
    </>
  );
}
