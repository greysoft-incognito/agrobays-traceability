import { ApiError, type Profile } from '@agrobays/api-client';
import { Card, SegmentedLinks, buttonClasses } from '@agrobays/ui/web';
import { Check, Info, Layers, Lock, RotateCw, Search, ShieldQuestion } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Block, PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { LotTable } from '@/components/validation/LotTable';
import { RequirementList } from '@/components/validation/RequirementList';
import { ValidationResult } from '@/components/validation/ValidationResult';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';
import { runValidation } from './actions';

export const metadata: Metadata = { title: 'Validation' };

const quickBatches = ['AB-2291', 'AB-2360'];

export default function ValidationPage({ searchParams }: PageProps<'/validation'>) {
  return (
    <Suspense fallback={<ValidationSkeleton />}>
      <Validation searchParams={searchParams} />
    </Suspense>
  );
}

async function Validation({ searchParams }: Pick<PageProps<'/validation'>, 'searchParams'>) {
  const query = await searchParams;
  const batch = String(query.batch ?? quickBatches[0]).toUpperCase();
  const page = Math.max(Number(query.page) || 1, 1);
  const client = await api();

  if (!AccessPolicy.for(await currentUser()).canValidate) {
    return <StaffOnly />;
  }

  const profiles = await guard(client.profiles.list({ per_page: 50 }));
  const runnable = profiles.data.filter((profile): profile is Profile & { latest_version_id: string } =>
    Boolean(profile.status === 'enabled' && profile.latest_version_id),
  );
  const profileId = String(query.profile ?? runnable[0]?.latest_version_id ?? '');

  const [run, lots] = await Promise.all([
    client.validation.latest(batch, profileId).catch((error: unknown) => {
      if (error instanceof ApiError && error.isNotFound) {
        return null;
      }

      return guard(Promise.reject(error));
    }),
    guard(client.validation.lots({ page, per_page: 25, profile_version_id: profileId })),
  ]);

  const withProfile = (href: string) => `${href}&profile=${encodeURIComponent(profileId)}`;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted">Validation and compliance gap engine</span>
          <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">Check a batch</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedLinks
            label="Batch"
            link={Link}
            active={batch}
            segments={quickBatches.map((code) => ({
              key: code,
              label: <span className="font-mono">{code}</span>,
              href: withProfile(routes.validation(code)),
            }))}
          />
          <form className="flex items-center gap-2" action="/validation">
            <input type="hidden" name="batch" value={batch} />
            <label className="flex h-12 items-center gap-2 rounded-[14px] bg-surface px-4 text-forest-soft shadow-control">
              <Layers aria-hidden="true" size={18} />
              <span className="sr-only">Profile</span>
              <select
                name="profile"
                defaultValue={profileId}
                className="cursor-pointer border-0 bg-transparent text-sm font-semibold text-ink outline-none"
              >
                {runnable.map((profile) => (
                  <option key={profile.slug} value={profile.latest_version_id}>
                    {profile.name} {profile.version_label.split(' · ')[0]}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" aria-label="Use this profile" className={buttonClasses('primary', 'w-12 px-0')}>
              <Check aria-hidden="true" size={18} className="text-lime" />
            </button>
          </form>
        </div>
      </header>

      {query.notice === 'stale' ? (
        <p role="status" className="m-0 flex items-center gap-2.5 rounded-2xl bg-warning-bg px-5 py-3.5 text-sm font-semibold text-warning-ink">
          <Info aria-hidden="true" size={17} />
          A newer check exists for this batch. Run the check again, then generate the certificate from the new result.
        </p>
      ) : null}

      <form action="/validation" className="card flex flex-wrap items-center gap-3 p-3 pl-5">
        <input type="hidden" name="profile" value={profileId} />
        <Search aria-hidden="true" size={18} className="text-muted" />
        <label htmlFor="batch-code" className="sr-only">
          Batch or crate code
        </label>
        <input
          id="batch-code"
          name="batch"
          placeholder="Check another batch or crate code"
          className="h-11 min-w-0 flex-[1_1_200px] border-0 bg-transparent font-mono text-sm font-semibold uppercase outline-none placeholder:font-sans placeholder:font-normal placeholder:normal-case"
        />
        <button type="submit" className={buttonClasses('soft', 'h-11')}>
          Look up
        </button>
      </form>

      {run ? (
        <div className="flex flex-wrap items-stretch gap-5">
          <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-3">
            <ValidationResult run={run} />
            <form action={runValidation}>
              <input type="hidden" name="batch" value={batch} />
              <input type="hidden" name="profile" value={profileId} />
              <button type="submit" className={buttonClasses('surface', 'w-full')}>
                <RotateCw aria-hidden="true" size={17} />
                Run the check again
              </button>
            </form>
          </div>
          <RequirementList requirements={run.requirements} />
        </div>
      ) : (
        <Card className="flex flex-wrap items-center gap-5 p-7">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-warning-bg text-warning-ink">
            <ShieldQuestion aria-hidden="true" size={22} />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 className="m-0 text-lg font-bold">
              <span className="font-mono">{batch}</span> has not been checked against this profile
            </h2>
            {query.error === 'unknown' ? (
              <p role="alert" className="m-0 text-sm font-semibold text-danger-ink">
                No batch with this code exists in this workspace. Check the code and try again.
              </p>
            ) : (
              <p className="m-0 text-sm text-muted">
                A check walks the batch&apos;s full ancestry and pins the result to today&apos;s genealogy.
              </p>
            )}
          </div>
          <form action={runValidation}>
            <input type="hidden" name="batch" value={batch} />
            <input type="hidden" name="profile" value={profileId} />
            <button type="submit" className={buttonClasses('primary')}>
              Run the check
            </button>
          </form>
        </Card>
      )}

      <LotTable
        lots={lots.data}
        meta={lots.meta}
        pageHref={(target) => `${withProfile(routes.validation(batch))}&page=${target}`}
      />
    </>
  );
}

function ValidationSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <Block className="h-[68px] rounded-card" />
      <div className="flex flex-wrap gap-5">
        <Block className="h-[420px] flex-[1_1_300px] rounded-card" />
        <PanelSkeleton className="flex-[2_1_520px]" />
      </div>
    </>
  );
}

function StaffOnly() {
  return (
    <Card className="flex items-center gap-5 p-7">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-canvas text-forest-soft">
        <Lock aria-hidden="true" size={22} />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="m-0 text-lg font-bold">Validation is run by the workspace team</h1>
        <p className="m-0 text-sm text-muted">
          Checks and certificates are handled by client admins and Agrobays operators. Issued certificates are under
          Documents.
        </p>
      </div>
    </Card>
  );
}
