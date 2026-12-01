import type { SubmissionStatus } from '@agrobays/api-client';
import { Card, PageHeader, SegmentedLinks } from '@agrobays/ui/web';
import { Send } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Pagination } from '@/components/common/Pagination';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { SubmissionRow } from '@/components/filing/SubmissionRow';
import { FormAlert } from '@/components/forms/Field';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Filings' };

const filters: { key: SubmissionStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'submitted', label: 'Waiting' },
  { key: 'available', label: 'Registered' },
  { key: 'failed', label: 'Not sent' },
  { key: 'rejected', label: 'Rejected' },
];

const notices: Record<string, { tone: 'success' | 'error'; text: string }> = {
  retried: { tone: 'success', text: 'Sent to the queue again.' },
  checked: {
    tone: 'success',
    text: 'Checked with the authority. The filing below shows its answer.',
  },
  unavailable: {
    tone: 'error',
    text: 'That filing could not be followed up. Reload and try again.',
  },
};

export default function SubmissionsPage({ searchParams }: PageProps<'/submissions'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[420px]" />
        </>
      }
    >
      <Submissions searchParams={searchParams} />
    </Suspense>
  );
}

async function Submissions({ searchParams }: Pick<PageProps<'/submissions'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canFileDocuments) {
    notFound();
  }

  const query = await searchParams;
  const status = filters.find((filter) => filter.key === query.status && filter.key !== 'all')
    ?.key as SubmissionStatus | undefined;
  const page = Math.max(Number(query.page) || 1, 1);
  const filed = typeof query.filed === 'string' ? query.filed : null;
  const notice = typeof query.notice === 'string' ? notices[query.notice] : undefined;
  const filings = await guard((await api()).submissions.list({ status, page, per_page: 20 }));
  const back = routes.submissions({ status, page });

  return (
    <>
      <PageHeader eyebrow="Documents filed directly with an authority" title="Filings" />

      {filed ? (
        <FormAlert tone="success">
          {filed} is queued. It is sent in the background, then the authority&apos;s numbers show
          here.
        </FormAlert>
      ) : null}
      {notice ? <FormAlert tone={notice.tone}>{notice.text}</FormAlert> : null}

      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <SegmentedLinks
          label="Filter filings"
          link={Link}
          active={status ?? 'all'}
          className="w-max"
          segments={filters.map(({ key, label }) => ({
            key,
            label,
            href: routes.submissions({ status: key === 'all' ? undefined : key }),
          }))}
        />
      </div>

      {filings.data.length ? (
        <Card className="flex flex-col gap-1 p-2 sm:p-3">
          <ul aria-label="Filings" className="m-0 flex list-none flex-col gap-1 p-0">
            {filings.data.map((submission) => (
              <SubmissionRow key={submission.id} submission={submission} back={back} />
            ))}
          </ul>
          <Pagination
            meta={filings.meta}
            noun="filings"
            href={(next) => routes.submissions({ status, page: next })}
          />
        </Card>
      ) : (
        <Card className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-[18px] bg-lime text-forest">
            <Send aria-hidden="true" size={24} />
          </span>
          <h2 className="m-0 text-xl font-extrabold">
            {status ? 'No filings with this status' : 'Nothing filed yet'}
          </h2>
          <p className="m-0 max-w-md text-sm text-muted">
            Open a document whose profile files with an authority, such as an EU due-diligence
            package, and choose File.
          </p>
        </Card>
      )}
    </>
  );
}
