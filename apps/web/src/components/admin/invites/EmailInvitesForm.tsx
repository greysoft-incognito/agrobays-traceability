'use client';

import type { Workspace } from '@agrobays/api-client';
import { Chip } from '@agrobays/ui/web';
import { CircleUserRound, MailCheck, Send } from 'lucide-react';
import { Fragment, useActionState, useState } from 'react';
import { sendEmailInvites, type EmailInviteState } from '@/app/(app)/admin/invites/actions';
import { FormAlert, TextAreaField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { InviteSettingsFields } from './InviteSettingsFields';

const MAX = 500;

function countOf(raw: string): number {
  return new Set(raw.split(/[\s,;]+/).filter((entry) => entry.includes('@'))).size;
}

/** Invites a pasted list of addresses; each gets a single-use sign-up link. */
export function EmailInvitesForm({ workspaces }: { workspaces: Pick<Workspace, 'id' | 'name'>[] }) {
  const [state, action] = useActionState<EmailInviteState, FormData>(sendEmailInvites, {
    status: 'idle',
    message: null,
    errors: {},
    values: { emails: '', expires_at: '', workspace_id: '', access_level: '' },
  });
  const [count, setCount] = useState(countOf(state.values.emails));
  const [counted, setCounted] = useState(state);

  if (counted !== state) {
    setCounted(state);
    setCount(countOf(state.values.emails));
  }
  const { values, errors } = state;

  return (
    <form action={action} noValidate className="flex flex-col gap-8">
      {state.message ? <FormAlert>{state.message}</FormAlert> : null}
      {state.status === 'done' && state.sent ? <SentSummary state={state} /> : null}

      <Fragment key={JSON.stringify(values)}>
        <div className="flex flex-col gap-2">
          <TextAreaField
            name="emails"
            label="Email addresses"
            rows={6}
            defaultValue={values.emails}
            onChange={(event) => setCount(countOf(event.target.value))}
            placeholder={'amina@kanograin.ng\nbala@kanograin.ng, chioma@freshfarms.ng'}
            help="Paste a list. Commas, spaces and new lines all work."
            error={errors.emails}
          />
          <span
            className={
              count > MAX
                ? 'self-end text-xs font-bold text-danger-ink'
                : 'self-end text-xs font-semibold text-muted'
            }
          >
            {count} of {MAX} addresses
          </span>
        </div>

        <InviteSettingsFields
          values={values}
          errors={errors}
          workspaces={workspaces}
          expiryHelp="Leave empty for 14 days. Each link works once."
        />
      </Fragment>

      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton
          pendingLabel="Sending invites"
          icon={<Send aria-hidden="true" size={18} className="text-lime" />}
        >
          {count > 1 ? `Send ${count} invites` : 'Send invite'}
        </SubmitButton>
        <span className="text-[13px] text-muted">
          People who already have an account are skipped.
        </span>
      </div>
    </form>
  );
}

function SentSummary({ state }: { state: EmailInviteState }) {
  const sent = state.sent ?? [];
  const registered = state.registered ?? [];

  return (
    <section
      role="status"
      className="flex flex-col gap-4 rounded-3xl bg-success-bg/70 p-5 text-success-ink"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-lime text-forest">
          <MailCheck aria-hidden="true" size={20} />
        </span>
        <div className="flex flex-col">
          <strong className="text-base font-extrabold text-ink">
            {sent.length === 1 ? '1 invite sent' : `${sent.length} invites sent`}
          </strong>
          <span className="text-[13px] text-muted">
            The emails use the Sign-up invite message from Settings.
          </span>
        </div>
      </div>
      {registered.length ? (
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-ink-soft">
            Already have an account, so not invited:
          </span>
          <div className="flex flex-wrap gap-2">
            {registered.map((email) => (
              <Chip key={email} icon={<CircleUserRound aria-hidden="true" size={12} />}>
                {email}
              </Chip>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
