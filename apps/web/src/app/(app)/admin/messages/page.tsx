import type { MessageTemplate } from '@agrobays/api-client';
import { Card, Chip, PageHeader, cn } from '@agrobays/ui/web';
import { ArrowLeft, ChevronRight, Mail, MessageSquareText, RotateCcw } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FormAlert } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { MessageForm } from '@/components/templates/MessageForm';
import { TemplateKinds } from '@/components/templates/TemplateKinds';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayTime } from '@/lib/format';
import { routes } from '@/lib/routes';
import { resetMessage } from './actions';

export const metadata: Metadata = { title: 'Messages' };

const notices: Record<string, { tone: 'success' | 'error'; text: string }> = {
  reset: { tone: 'success', text: 'The message is back to its default wording.' },
  unavailable: { tone: 'error', text: 'That change could not be made. Reload and try again.' },
};

export default function MessagesPage({ searchParams }: PageProps<'/admin/messages'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[560px]" />
        </>
      }
    >
      <Messages searchParams={searchParams} />
    </Suspense>
  );
}

async function Messages({ searchParams }: Pick<PageProps<'/admin/messages'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canManageTemplates) {
    notFound();
  }

  const query = await searchParams;
  const chosen = typeof query.message === 'string' ? query.message : null;
  const notice = typeof query.notice === 'string' ? notices[query.notice] : undefined;
  const client = await api();
  const messages = await guard(client.messages.list());
  const key = chosen ?? messages.data[0]?.key;
  const message = key ? await guard(client.messages.find(key)) : null;

  return (
    <>
      <PageHeader eyebrow="Wording of the emails and texts people receive" title="Messages" />

      <TemplateKinds active="messages" />

      {notice ? <FormAlert tone={notice.tone}>{notice.text}</FormAlert> : null}

      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card
          as="nav"
          aria-label="Messages"
          className={cn('flex flex-col gap-1 p-3', chosen && 'hidden lg:flex')}
        >
          {messages.data.map((item) => (
            <MessageLink key={item.key} message={item} active={item.key === message?.key} />
          ))}
        </Card>

        {message ? <Editor message={message} notice={query.notice} /> : null}
      </div>
    </>
  );
}

function MessageLink({ message, active }: { message: MessageTemplate; active: boolean }) {
  const Icon = message.channels.includes('mail') ? Mail : MessageSquareText;

  return (
    <Link
      href={routes.messages(message.key)}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3.5 rounded-2xl p-3 transition-colors',
        active ? 'lg:bg-forest lg:text-white' : 'hover:bg-subtle',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-[14px]',
          active ? 'bg-lime text-forest' : 'bg-lime-soft text-forest-soft',
        )}
      >
        <Icon size={20} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[15px] font-bold">{message.label}</span>
        <span className={cn('text-[13px]', active ? 'text-muted lg:text-[#C9D6CE]' : 'text-muted')}>
          {channelNames(message)}
          {message.custom_fields.length ? ' · Replaced' : ''}
        </span>
      </span>
      <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-label lg:hidden" />
    </Link>
  );
}

function Editor({ message, notice }: { message: MessageTemplate; notice: unknown }) {
  return (
    <Card aria-labelledby="message-h" className="flex flex-col gap-6 p-5 sm:p-7">
      <Link
        href={routes.messages()}
        className="flex items-center gap-1.5 text-sm font-semibold text-muted lg:hidden"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        All messages
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex max-w-xl flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {message.channels.includes('mail') ? (
              <Chip tone="info" icon={<Mail aria-hidden="true" size={12} />}>
                Email
              </Chip>
            ) : null}
            {message.channels.includes('sms') ? (
              <Chip tone="info" icon={<MessageSquareText aria-hidden="true" size={12} />}>
                SMS
              </Chip>
            ) : null}
            {message.updated_at ? (
              <span className="text-[13px] text-muted">Changed {dayTime(message.updated_at)}</span>
            ) : null}
          </div>
          <h2 id="message-h" className="m-0 text-2xl font-extrabold tracking-[-0.01em]">
            {message.label}
          </h2>
        </div>
        {message.custom ? (
          <form action={resetMessage}>
            <input type="hidden" name="message" value={message.key} />
            <SubmitButton
              variant="soft"
              pendingLabel="Resetting"
              className="h-10 px-4 text-sm"
              icon={<RotateCcw aria-hidden="true" size={16} />}
            >
              Reset all to default
            </SubmitButton>
          </form>
        ) : null}
      </header>

      {message.args.length ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-lime-soft px-4 py-3 text-[13px] text-forest">
          <span className="font-semibold">Placeholders</span>
          {message.args.map((arg) => (
            <code
              key={arg}
              className="rounded-lg bg-surface px-2 py-0.5 font-mono text-xs font-semibold"
            >
              :{arg}
            </code>
          ))}
          <span className="text-forest-soft">are filled in when the message is sent.</span>
        </div>
      ) : null}

      <MessageForm key={`${message.key}-${String(notice ?? '')}`} message={message} />
    </Card>
  );
}

function channelNames(message: MessageTemplate): string {
  return message.channels.map((channel) => (channel === 'mail' ? 'Email' : 'SMS')).join(' and ');
}
