import { ApiError, type CratePageText, type PublicCrate, type Stage } from '@agrobays/api-client';
import { buttonClasses, cn } from '@agrobays/ui/web';
import {
  Lock,
  Package,
  ScanLine,
  ShieldCheck,
  ShieldQuestion,
  Sprout,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Block } from '@/components/common/Skeletons';
import { CrateCodeForm } from '@/components/public/CrateCodeForm';
import { PublicShell } from '@/components/public/PublicShell';
import { guestApi } from '@/lib/api';
import { CratePageCopy } from '@/lib/crate-page-text';

const stageIcons: Partial<Record<Stage, LucideIcon>> = {
  harvest: Sprout,
  aggregation: Warehouse,
  storage: Warehouse,
  processing: ShieldCheck,
  distribution: Package,
};

export async function generateMetadata({ params }: PageProps<'/c/[code]'>): Promise<Metadata> {
  const { code } = await params;

  return { title: `Crate ${decodeURIComponent(code).toUpperCase()}` };
}

export default function CratePage({ params }: PageProps<'/c/[code]'>) {
  return (
    <Suspense fallback={<CrateSkeleton />}>
      <CrateLookup params={params} />
    </Suspense>
  );
}

async function CrateLookup({ params }: Pick<PageProps<'/c/[code]'>, 'params'>) {
  const code = decodeURIComponent((await params).code).toUpperCase();
  const [crate, text] = await Promise.all([
    guestApi()
      .public.crate(code)
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.isNotFound) {
          return null;
        }

        throw error;
      }),
    CratePageCopy.load(),
  ]);

  return crate ? (
    <CrateFound crate={crate} text={text} />
  ) : (
    <CrateMissing code={code} text={text} />
  );
}

function CrateFound({ crate, text }: { crate: PublicCrate; text: CratePageText }) {
  return (
    <PublicShell
      hero={
        <div className="flex flex-col gap-2 pt-1.5">
          <span className="text-[13px] text-sage">Crate</span>
          <h1 className="m-0 font-mono text-[38px] leading-none font-semibold">{crate.code}</h1>
          <span className="mt-1 inline-flex h-7 items-center gap-1.5 self-start rounded-full bg-lime px-3 text-xs font-bold text-forest">
            <ShieldCheck aria-hidden="true" size={14} />
            {crate.traced ? text.traced_badge : text.partly_traced_badge}
          </span>
        </div>
      }
      footer={
        <Link href="/c" className={buttonClasses('soft', 'h-14 w-full rounded-[18px] bg-[#EEF3EA] text-base')}>
          <ScanLine aria-hidden="true" size={19} />
          Check another crate
        </Link>
      }
    >
      <dl className="card m-0 grid grid-cols-2 gap-2 p-2.5">
        {crate.facts.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-0.5 rounded-2xl bg-canvas p-3">
            <dt className="text-[11px] font-bold tracking-[.1em] text-label uppercase">{fact.label}</dt>
            <dd className="m-0 text-[15px] font-bold">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="journey-h" className="card flex flex-col gap-3.5 p-4">
        <h2 id="journey-h" className="m-0 text-[17px] font-extrabold">
          {text.journey_heading}
        </h2>
        <ol className="m-0 list-none p-0">
          {crate.journey.map((step, index) => {
            const Icon = stageIcons[step.stage as Stage] ?? Package;
            const last = index === crate.journey.length - 1;

            return (
              <li key={`${step.stage}-${index}`} className={cn('relative flex gap-3.5', !last && 'pb-[18px]')}>
                {last ? null : (
                  <span aria-hidden="true" className="absolute top-[38px] bottom-0.5 left-[17px] w-0.5 bg-[#E1EBDB]" />
                )}
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-xl',
                    step.current ? 'bg-forest text-lime' : 'bg-lime-soft text-forest-soft',
                  )}
                >
                  <Icon size={17} />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-bold">{step.title}</span>
                  <span className="text-[13px] text-[#5E7568]">{step.detail}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <p className="m-0 flex items-start gap-2 px-1.5 text-xs text-[#5E7568]">
        <Lock aria-hidden="true" size={14} className="mt-px shrink-0" />
        {crate.privacy_note}
      </p>
    </PublicShell>
  );
}

function CrateMissing({ code, text }: { code: string; text: CratePageText }) {
  return (
    <PublicShell
      hero={
        <div className="flex flex-col gap-2 pt-1.5">
          <span className="text-[13px] text-sage">Crate</span>
          <h1 className="m-0 font-mono text-[38px] leading-none font-semibold">{code}</h1>
        </div>
      }
    >
      <section className="card flex flex-col gap-5 p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-warning-bg text-warning-ink">
            <ShieldQuestion aria-hidden="true" size={20} />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="m-0 text-base font-extrabold">{text.missing_title}</h2>
            <p className="m-0 text-sm text-muted">{text.missing_message}</p>
          </div>
        </div>
        <CrateCodeForm defaultValue={code} />
      </section>
    </PublicShell>
  );
}

function CrateSkeleton() {
  return (
    <PublicShell hero={<Block className="h-24 w-48 bg-white/10" />}>
      <Block className="h-40 rounded-card" />
      <Block className="h-72 rounded-card" />
    </PublicShell>
  );
}
