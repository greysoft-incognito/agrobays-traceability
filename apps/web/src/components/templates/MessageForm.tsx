'use client';

import type { MessageTemplate } from '@agrobays/api-client';
import { Chip, cn } from '@agrobays/ui/web';
import { Mail, MessageSquareText, RotateCcw, Save } from 'lucide-react';
import { useActionState, useState, type ReactNode } from 'react';
import { saveMessage, type MessageValues } from '@/app/(app)/admin/messages/actions';
import { FormAlert, TextAreaField, TextField } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/forms';
import { MarkdownEditor } from './MarkdownEditor';

type Field = keyof MessageValues;

const limits: Record<Field, number> = { subject: 150, body: 5000, sms: 320 };

/** A message's email subject and body and its SMS text, each with its default and a way back to it. */
export function MessageForm({ message }: { message: MessageTemplate }) {
  const [state, action] = useActionState<FormState<MessageValues>, FormData>(saveMessage, {
    status: 'idle',
    message: null,
    errors: {},
    values: { subject: message.subject ?? '', body: message.body ?? '', sms: message.sms ?? '' },
  });
  const [values, setValues] = useState(state.values);
  const set = (field: Field) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));
  const mail = message.channels.includes('mail');
  const sms = message.channels.includes('sms');

  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="message" value={message.key} />
      {state.message ? (
        <FormAlert tone={state.status === 'done' ? 'success' : 'error'}>{state.message}</FormAlert>
      ) : null}

      {mail ? (
        <Section icon={Mail} title="Email">
          <Row
            field="subject"
            value={values.subject}
            fallback={message.defaults.subject}
            onReset={set('subject')}
          >
            <TextField
              name="subject"
              label="Subject"
              value={values.subject}
              maxLength={limits.subject}
              error={state.errors.subject}
              onChange={(event) => set('subject')(event.target.value)}
            />
          </Row>
          <Row
            field="body"
            value={values.body}
            fallback={message.defaults.body}
            onReset={set('body')}
            showDefault={false}
          >
            <div className="flex flex-col gap-2">
              <label htmlFor="field-body" className="text-[13px] font-semibold text-ink-soft">
                Body
              </label>
              <MarkdownEditor
                id="field-body"
                name="body"
                value={values.body}
                onChange={set('body')}
                invalid={Boolean(state.errors.body)}
                describedBy="field-body-help"
              />
              <span id="field-body-help" className="text-[13px] leading-snug text-muted">
                Markdown. A paragraph that is only a link becomes a button.
              </span>
              {state.errors.body ? (
                <span className="text-[13px] font-semibold text-danger-ink">
                  {state.errors.body}
                </span>
              ) : null}
            </div>
          </Row>
        </Section>
      ) : null}

      {sms ? (
        <Section icon={MessageSquareText} title="SMS">
          <Row
            field="sms"
            value={values.sms}
            fallback={message.defaults.sms}
            onReset={set('sms')}
            parts
          >
            <TextAreaField
              name="sms"
              label="Text"
              rows={3}
              value={values.sms}
              maxLength={limits.sms}
              error={state.errors.sms}
              className="min-h-20"
              onChange={(event) => set('sms')(event.target.value)}
            />
          </Row>
        </Section>
      ) : null}

      <div className="flex justify-end">
        <SubmitButton
          pendingLabel="Saving"
          icon={<Save aria-hidden="true" size={18} className="text-lime" />}
        >
          Save message
        </SubmitButton>
      </div>
    </form>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Mail;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="m-0 flex items-center gap-2 text-[13px] font-bold tracking-[.06em] text-muted uppercase">
        <Icon aria-hidden="true" size={15} />
        {title}
      </h3>
      {children}
    </section>
  );
}

function Row({
  field,
  value,
  fallback,
  onReset,
  parts = false,
  showDefault = true,
  children,
}: {
  field: Field;
  value: string;
  fallback: string | null;
  onReset: (value: string) => void;
  parts?: boolean;
  showDefault?: boolean;
  children: ReactNode;
}) {
  const changed = value.trim() !== (fallback ?? '').trim();
  const segments = Math.max(Math.ceil(value.length / 160), 1);

  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-canvas p-4">
      {children}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
        <span className="flex items-center gap-2">
          {changed ? <Chip tone="lime">Replaced</Chip> : <Chip>Default</Chip>}
          <span
            className={cn(
              'tabular-nums',
              value.length > limits[field] ? 'text-danger-ink' : 'text-muted',
            )}
          >
            {value.length} / {limits[field]}
            {parts ? ` · ${segments} ${segments === 1 ? 'text' : 'texts'}` : null}
          </span>
        </span>
        {changed ? (
          <button
            type="button"
            onClick={() => onReset(fallback ?? '')}
            className="flex items-center gap-1.5 font-semibold text-forest-soft hover:text-forest"
          >
            <RotateCcw aria-hidden="true" size={14} />
            Use default
          </button>
        ) : null}
      </div>
      {changed && fallback && showDefault ? (
        <p className="m-0 text-[13px] leading-snug text-muted">
          Default: <span className="text-ink-soft">{fallback}</span>
        </p>
      ) : null}
    </div>
  );
}
