import type { ValidationRun } from '@agrobays/api-client';
import { cn } from '@agrobays/ui/web';
import { FileCheck2, UserRoundCheck } from 'lucide-react';
import Link from 'next/link';
import { generateCertificate } from '@/app/(app)/validation/actions';
import { dayDateTime, shortHash } from '@/lib/format';
import { routes } from '@/lib/routes';

/** Hero panel: score ring, verdict and the next step for this run. */
export function ValidationResult({ run }: { run: ValidationRun }) {
  const met = run.status === 'met';
  const share = run.total ? Math.round((run.met / run.total) * 100) : 0;

  return (
    <section
      aria-labelledby="result-h"
      className={cn(
        'flex min-w-0 flex-[1_1_300px] flex-col gap-5 rounded-card p-7',
        met ? 'bg-forest text-white' : 'bg-danger-bg text-[#5B1410]',
      )}
    >
      <div className="flex items-center gap-4">
        <div
          aria-hidden="true"
          className="flex size-[88px] shrink-0 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(${met ? '#C4EB6B' : '#A12A20'} ${share}%, ${met ? 'rgba(255,255,255,.12)' : '#F2A49D'} 0)`,
          }}
        >
          <div className={cn('flex size-[70px] flex-col items-center justify-center rounded-full', met ? 'bg-forest' : 'bg-danger-bg')}>
            <span className="text-2xl font-extrabold">
              {run.met}/{run.total}
            </span>
            <span className="text-[11px] opacity-80">met</span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <span
            className={cn(
              'inline-flex h-[26px] items-center self-start rounded-full px-2.5 text-xs font-semibold',
              met ? 'bg-lime/[.18] text-lime' : 'bg-surface text-danger-ink',
            )}
          >
            {met ? 'Ready for certificate' : 'Not ready'}
          </span>
          <h2 id="result-h" className="m-0 text-[22px] font-extrabold tracking-[-0.01em]">
            {run.headline}
          </h2>
        </div>
      </div>
      <p className="m-0 text-sm leading-relaxed opacity-90">{run.summary}</p>
      <div className="flex flex-col gap-1 text-xs opacity-80">
        <span>Checked {dayDateTime(run.checked_at)}</span>
        <span>
          Genealogy snapshot <span className="font-mono" title={run.snapshot_hash}>
            {shortHash(run.snapshot_hash)}
          </span> · {run.profile_version.name} v
          {run.profile_version.version}
        </span>
      </div>
      {met ? (
        <form action={generateCertificate}>
          <input type="hidden" name="run" value={run.id} />
          <input type="hidden" name="batch" value={run.batch_code} />
          <input type="hidden" name="profile" value={run.profile_version.id} />
          <button
            type="submit"
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-lime px-5 text-sm font-bold text-forest hover:bg-[#b5e055]"
          >
            <FileCheck2 aria-hidden="true" size={18} />
            Generate movement certificate
          </button>
        </form>
      ) : run.blocking_subject ? (
        <Link
          href={routes.registry(run.blocking_subject.kind === 'actor' ? 'actors' : 'origins')}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[14px] bg-danger-ink px-5 text-sm font-bold text-white no-underline hover:bg-[#8a221a]"
        >
          <UserRoundCheck aria-hidden="true" size={18} />
          Open {run.blocking_subject.label} record
        </Link>
      ) : null}
    </section>
  );
}
