import { buttonClasses } from '@agrobays/ui/web';
import { LockKeyhole } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { SignUpForm } from '@/components/auth/SignUpForm';
import { guestApi } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Create an account' };

export default function SignUpPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div className="skeleton h-[480px]" />}>
        <SignUp />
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

async function SignUp() {
  await connection();

  const { open } = await guestApi()
    .auth.registrationStatus()
    .catch(() => ({ open: false }));

  if (!open) {
    return (
      <div className="flex flex-col items-start gap-4">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-subtle text-forest">
          <LockKeyhole aria-hidden="true" size={24} />
        </span>
        <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">Sign-ups are closed</h2>
        <p className="m-0 text-sm leading-relaxed text-muted">
          Accounts are created by invitation. Ask the admin of the workspace you work with to add
          your email, then sign in.
        </p>
        <Link href={routes.login} className={buttonClasses('soft', 'h-12')}>
          Go to sign in
        </Link>
      </div>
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
    </>
  );
}
