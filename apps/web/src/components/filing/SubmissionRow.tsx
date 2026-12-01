import type { Submission } from '@agrobays/api-client';
import { Chip, cn } from '@agrobays/ui/web';
import { CircleCheck, CircleX, Clock, RefreshCw, RotateCcw, Send, Undo2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { followUpFiling } from '@/app/(app)/submissions/actions';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { dayTime } from '@/lib/format';
import { environmentLabels, submissionStatusLooks } from '@/lib/labels';
import { routes } from '@/lib/routes';

const icons: Record<Submission['status'], { icon: LucideIcon; tone: string }> = {
  queued: { icon: Clock, tone: 'bg-subtle text-muted' },
  submitted: { icon: Send, tone: 'bg-info-bg text-info-ink' },
  available: { icon: CircleCheck, tone: 'bg-success-bg text-success-ink' },
  rejected: { icon: CircleX, tone: 'bg-danger-bg text-danger-ink' },
  withdrawn: { icon: Undo2, tone: 'bg-warning-bg text-warning-ink' },
  failed: { icon: CircleX, tone: 'bg-danger-bg text-danger-ink' },
};

/** One filing: the document, where it stands with the authority, its numbers and what can be done next. */
export function SubmissionRow({ submission, back }: { submission: Submission; back: string }) {
  const look = submissionStatusLooks[submission.status];
  const { icon: Icon, tone } = icons[submission.status];
  const numbers = [
    { label: 'DDS id', value: submission.external_id },
    { label: 'Reference', value: submission.reference_number },
    { label: 'Verification', value: submission.verification_number },
  ].filter((entry) => entry.value);
  const problem = submission.status === 'failed' || submission.status === 'rejected';
  const when = submission.submitted_at ?? submission.created_at;

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-2xl p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:p-4">
      <span
        aria-hidden="true"
        className={cn('flex size-11 shrink-0 items-center justify-center rounded-[14px]', tone)}
      >
        <Icon size={20} />
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={routes.documents(submission.document_id)}
            className="font-mono text-[15px] font-bold text-ink hover:underline"
          >
            {submission.document_number}
          </Link>
          <Chip tone={look.tone}>{look.label}</Chip>
        </div>
        <span className="text-[13px] text-muted">
          {environmentLabels[submission.environment] ?? submission.environment}
          {when ? ` · ${submission.submitted_at ? 'sent' : 'queued'} ${dayTime(when)}` : null}
          {submission.attempts > 1 ? ` · ${submission.attempts} attempts` : null}
          {submission.checked_at ? ` · checked ${dayTime(submission.checked_at)}` : null}
        </span>

        {numbers.length ? (
          <dl className="m-0 flex flex-wrap gap-2">
            {numbers.map(({ label, value }) => (
              <div key={label} className="flex items-center gap-2 rounded-xl bg-subtle px-3 py-1.5">
                <dt className="text-xs font-semibold text-muted">{label}</dt>
                <dd className="m-0 font-mono text-[13px] font-semibold text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {submission.detail && problem ? (
          <p className="m-0 rounded-xl bg-danger-bg px-3 py-2 text-[13px] leading-snug text-danger-ink">
            {submission.detail}
          </p>
        ) : null}
      </div>

      {submission.status === 'failed' || submission.status === 'submitted' ? (
        <form action={followUpFiling} className="col-start-2 sm:col-start-3">
          <input type="hidden" name="submission" value={submission.id} />
          <input type="hidden" name="back" value={back} />
          {submission.status === 'failed' ? (
            <SubmitButton
              name="intent"
              value="retry"
              variant="soft"
              pendingLabel="Sending"
              className="h-10 px-4 text-sm"
              icon={<RotateCcw aria-hidden="true" size={16} />}
            >
              Send again
            </SubmitButton>
          ) : (
            <SubmitButton
              name="intent"
              value="check"
              variant="soft"
              pendingLabel="Checking"
              className="h-10 px-4 text-sm"
              icon={<RefreshCw aria-hidden="true" size={16} />}
            >
              Check now
            </SubmitButton>
          )}
        </form>
      ) : null}
    </li>
  );
}
