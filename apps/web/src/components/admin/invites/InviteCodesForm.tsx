'use client';

import type { SignupInvite, Workspace } from '@agrobays/api-client';
import { buttonClasses } from '@agrobays/ui/web';
import { Download, Hash, ListFilter, Sparkles, UsersRound } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useActionState } from 'react';
import { generateInviteCodes, type InviteCodeState } from '@/app/(app)/admin/invites/actions';
import { FormAlert, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { dayDate } from '@/lib/format';
import { routes } from '@/lib/routes';
import { CopyButton } from './CopyButton';
import { formatCode } from './inviteLooks';
import { InviteSettingsFields } from './InviteSettingsFields';

/** Generates a batch of codes that each admit a set number of people. */
export function InviteCodesForm({ workspaces }: { workspaces: Pick<Workspace, 'id' | 'name'>[] }) {
  const [state, action] = useActionState<InviteCodeState, FormData>(generateInviteCodes, {
    status: 'idle',
    message: null,
    errors: {},
    values: { count: '10', max_uses: '1', expires_at: '', workspace_id: '', access_level: '' },
  });
  const { values, errors } = state;

  return (
    <div className="flex flex-col gap-8">
      {state.status === 'done' && state.codes?.length ? (
        <GeneratedCodes codes={state.codes} batch={state.batch ?? ''} />
      ) : null}

      <form action={action} noValidate className="flex flex-col gap-8">
        {state.message ? <FormAlert>{state.message}</FormAlert> : null}

        <Fragment key={JSON.stringify(values)}>
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              name="count"
              label="How many codes"
              type="number"
              min={1}
              max={500}
              inputMode="numeric"
              defaultValue={values.count}
              help="Up to 500 at a time."
              error={errors.count}
              icon={<Hash aria-hidden="true" size={18} />}
            />
            <TextField
              name="max_uses"
              label="People per code"
              type="number"
              min={1}
              inputMode="numeric"
              defaultValue={values.max_uses}
              help="1 for a personal code, more to share one with a group."
              error={errors.max_uses}
              icon={<UsersRound aria-hidden="true" size={18} />}
            />
          </div>

          <InviteSettingsFields
            values={values}
            errors={errors}
            workspaces={workspaces}
            expiryHelp="Leave empty for codes that never expire."
          />
        </Fragment>

        <SubmitButton
          pendingLabel="Generating codes"
          icon={<Sparkles aria-hidden="true" size={18} className="text-lime" />}
          className="w-fit"
        >
          Generate codes
        </SubmitButton>
      </form>
    </div>
  );
}

function GeneratedCodes({ codes, batch }: { codes: SignupInvite[]; batch: string }) {
  const first = codes[0]!;
  const csv = [
    'code,people_per_code,valid_until,workspace',
    ...codes.map((code) =>
      [formatCode(code.code), code.max_uses, code.expires_at ?? '', code.workspace?.name ?? '']
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(','),
    ),
  ].join('\n');

  function download() {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = Object.assign(document.createElement('a'), {
      href: url,
      download: `invite-codes-${batch.slice(0, 8)}.csv`,
    });

    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section
      role="status"
      className="flex flex-col gap-5 rounded-3xl bg-forest p-5 text-white sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <strong className="text-lg font-extrabold">
            {codes.length === 1 ? '1 code ready' : `${codes.length} codes ready`}
          </strong>
          <span className="text-[13px] text-[#C9D6CE]">
            Each admits {first.max_uses === 1 ? 'one person' : `${first.max_uses} people`}
            {first.expires_at ? ` until ${dayDate(first.expires_at)}` : ', with no expiry'}
            {first.workspace ? ` and adds them to ${first.workspace.name}` : ''}.
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton
            text={codes.map((code) => formatCode(code.code)).join('\n')}
            label="Copy all"
          />
          <button type="button" onClick={download} className={buttonClasses('soft', 'h-11')}>
            <Download aria-hidden="true" size={16} />
            CSV
          </button>
          <Link
            href={routes.invites({ kind: 'code', batch })}
            className={buttonClasses('lime', 'h-11')}
          >
            <ListFilter aria-hidden="true" size={16} />
            View batch
          </Link>
        </div>
      </div>
      <ul className="m-0 grid max-h-[320px] list-none grid-cols-2 gap-2 overflow-y-auto p-0 sm:grid-cols-3 lg:grid-cols-4">
        {codes.map((code) => (
          <li
            key={code.id}
            className="rounded-xl bg-white/[.08] px-3 py-2.5 text-center font-mono text-[15px] font-bold tracking-[0.08em] text-lime"
          >
            {formatCode(code.code)}
          </li>
        ))}
      </ul>
    </section>
  );
}
