import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { LoginForm } from '@/components/auth/LoginForm';
import { guestApi } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <AuthShell>
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">Sign in</h2>
        <p className="m-0 text-sm text-muted">Use the work email your workspace admin invited.</p>
      </div>
      <Suspense fallback={<div className="skeleton h-[284px]" />}>
        <LoginForm />
      </Suspense>
      <div className="flex flex-col gap-2 text-center text-[13px] text-muted">
        <Suspense fallback={null}>
          <SignUpLink />
        </Suspense>
        <p className="m-0">
          Checking a crate?{' '}
          <Link href="/c" className="font-semibold text-forest-soft hover:text-forest">
            Look it up without an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}

async function SignUpLink() {
  await connection();

  const { open } = await guestApi()
    .auth.registrationStatus()
    .catch(() => ({ open: false }));

  if (!open) {
    return null;
  }

  return (
    <p className="m-0">
      New here?{' '}
      <Link href={routes.signUp} className="font-semibold text-forest-soft hover:text-forest">
        Create an account
      </Link>
    </p>
  );
}
