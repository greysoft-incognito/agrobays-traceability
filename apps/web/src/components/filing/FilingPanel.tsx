import type { Submission } from '@agrobays/api-client';
import { Chip, buttonClasses } from '@agrobays/ui/web';
import { Send } from 'lucide-react';
import Link from 'next/link';
import { submissionStatusLooks } from '@/lib/labels';
import { routes } from '@/lib/routes';

/** Where a document stands with the authority its profile files with, and the way to file it. */
export function FilingPanel({
  documentId,
  authority,
  latest,
}: {
  documentId: string;
  authority: string;
  latest: Submission | null;
}) {
  const active = latest && ['queued', 'submitted', 'available'].includes(latest.status);

  return (
    <div className="mt-2.5 flex flex-col gap-3 rounded-[14px] bg-canvas p-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-bold text-ink">Filed with {authority}</span>
        {latest ? (
          <Chip tone={submissionStatusLooks[latest.status].tone}>
            {submissionStatusLooks[latest.status].label}
          </Chip>
        ) : (
          <Chip>Not filed</Chip>
        )}
      </div>
      {latest?.reference_number ? (
        <span className="font-mono text-[13px] font-semibold text-ink-soft">
          Ref. {latest.reference_number}
        </span>
      ) : null}
      {!active ? (
        <Link
          href={routes.fileDocument(documentId)}
          className={buttonClasses('primary', 'h-10 text-sm')}
        >
          <Send aria-hidden="true" size={16} className="text-lime" />
          File with {authority}
        </Link>
      ) : null}
      {latest ? (
        <Link
          href={routes.submissions()}
          className="text-[13px] font-semibold text-forest-soft hover:underline"
        >
          See filings
        </Link>
      ) : null}
    </div>
  );
}
