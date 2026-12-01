import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
import { Logo } from '@/components/brand/Logo';

export const metadata: Metadata = { title: 'Sign in' };

const chain = [
  { code: 'H-0412', label: 'Harvest' },
  { code: 'AG-0188', label: 'Aggregation' },
  { code: 'G-0412-A', label: 'Processing' },
  { code: 'AB-2291', label: 'Crate', current: true },
];

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-wrap">
      <aside className="relative flex flex-[1_1_480px] flex-col justify-between gap-12 overflow-hidden bg-forest px-8 py-10 text-white sm:px-14 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-40 size-[520px] rounded-full bg-[radial-gradient(circle,rgba(196,235,107,.18),transparent_65%)]"
        />
        <Logo />

        <div className="relative flex max-w-[520px] flex-col gap-6">
          <h1 className="m-0 text-[40px] leading-[1.1] font-extrabold tracking-[-0.02em] sm:text-[48px]">
            Every batch, traced from origin to buyer.
          </h1>
          <p className="m-0 text-base leading-relaxed text-sage">
            One record of who produced what, where, and how it moved, ready to prove to any
            buyer or destination market.
          </p>

          <ol aria-label="Example trace" className="m-0 mt-4 flex list-none flex-wrap items-center gap-2 p-0">
            {chain.map((step, index) => (
              <li key={step.code} className="flex items-center gap-2">
                <span
                  className={
                    step.current
                      ? 'flex flex-col rounded-[14px] bg-lime px-3.5 py-2.5 text-forest shadow-[0_0_0_4px_rgba(196,235,107,.25)]'
                      : 'flex flex-col rounded-[14px] bg-white/[.07] px-3.5 py-2.5'
                  }
                >
                  <span className="font-mono text-[13px] font-semibold">{step.code}</span>
                  <span className={step.current ? 'text-[11px] text-forest/70' : 'text-[11px] text-sage-dim'}>
                    {step.label}
                  </span>
                </span>
                {index < chain.length - 1 ? (
                  <ArrowRight aria-hidden="true" size={16} className="text-sage-dim" />
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <p className="relative m-0 flex items-center gap-2 text-[13px] text-sage-dim">
          <ShieldCheck aria-hidden="true" size={16} className="text-lime" />
          Producer identities stay private. Every access is logged.
        </p>
      </aside>

      <main className="flex flex-[1_1_480px] items-center justify-center px-6 py-14">
        <div className="card flex w-full max-w-[440px] flex-col gap-8 p-8 sm:p-10">
          <div className="flex flex-col gap-2">
            <h2 className="m-0 text-[28px] font-extrabold tracking-[-0.02em]">Sign in</h2>
            <p className="m-0 text-sm text-muted">Use the work email your workspace admin invited.</p>
          </div>
          <Suspense fallback={<div className="skeleton h-[284px]" />}>
            <LoginForm />
          </Suspense>
          <p className="m-0 text-center text-[13px] text-muted">
            Checking a crate?{' '}
            <Link href="/c" className="font-semibold text-forest-soft hover:text-forest">
              Look it up without an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
