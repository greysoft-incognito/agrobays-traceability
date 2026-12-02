import type { ContentTemplate } from '@agrobays/api-client';
import { Card, Chip, PageHeader, cn } from '@agrobays/ui/web';
import { ArrowLeft, ChevronRight, FileText, Globe, RotateCcw, ScanLine } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FormAlert } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { ImageFieldForm } from '@/components/templates/ImageFieldForm';
import { TemplateForm } from '@/components/templates/TemplateForm';
import { TemplateKinds } from '@/components/templates/TemplateKinds';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayTime } from '@/lib/format';
import { routes } from '@/lib/routes';
import { resetTemplate } from './actions';

export const metadata: Metadata = { title: 'Templates' };

const icons: Record<string, LucideIcon> = { certificate: FileText, crate_page: ScanLine };

const notices: Record<string, { tone: 'success' | 'error'; text: string }> = {
  reset: { tone: 'success', text: 'Every field is back to its default.' },
  'image-removed': { tone: 'success', text: 'Image removed.' },
  unavailable: { tone: 'error', text: 'That change could not be made. Reload and try again.' },
};

export default function TemplatesPage({ searchParams }: PageProps<'/admin/templates'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[560px]" />
        </>
      }
    >
      <Templates searchParams={searchParams} />
    </Suspense>
  );
}

async function Templates({ searchParams }: Pick<PageProps<'/admin/templates'>, 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canManageTemplates) {
    notFound();
  }

  const query = await searchParams;
  const chosen = typeof query.template === 'string' ? query.template : null;
  const notice = typeof query.notice === 'string' ? notices[query.notice] : undefined;
  const client = await api();
  const templates = await guard(client.templates.list());
  const key = chosen ?? templates.data[0]?.key;
  const template = key ? await guard(client.templates.find(key)) : null;

  return (
    <>
      <PageHeader eyebrow="Wording and images on certificates and public pages" title="Templates" />

      <TemplateKinds active="templates" />

      {notice ? <FormAlert tone={notice.tone}>{notice.text}</FormAlert> : null}

      <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <Card
          as="nav"
          aria-label="Templates"
          className={cn('flex flex-col gap-1 p-3', chosen && 'hidden lg:flex')}
        >
          {templates.data.map((item) => (
            <TemplateLink key={item.key} template={item} active={item.key === template?.key} />
          ))}
        </Card>

        {template ? <Editor template={template} notice={query.notice} /> : null}
      </div>
    </>
  );
}

function TemplateLink({ template, active }: { template: ContentTemplate; active: boolean }) {
  const Icon = icons[template.key] ?? FileText;
  const replaced = template.fields.filter((field) => field.custom).length;

  return (
    <Link
      href={routes.templates(template.key)}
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
        <span className="truncate text-[15px] font-bold">{template.label}</span>
        <span className={cn('text-[13px]', active ? 'text-muted lg:text-[#C9D6CE]' : 'text-muted')}>
          {replaced ? `${replaced} of ${template.fields.length} replaced` : 'All defaults'}
        </span>
      </span>
      <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-label lg:hidden" />
    </Link>
  );
}

function Editor({ template, notice }: { template: ContentTemplate; notice: unknown }) {
  const images = template.fields.filter((field) => field.kind === 'image');
  const replaced = template.fields.some((field) => field.custom);

  return (
    <Card aria-labelledby="template-h" className="flex flex-col gap-6 p-5 sm:p-7">
      <Link
        href={routes.templates()}
        className="flex items-center gap-1.5 text-sm font-semibold text-muted lg:hidden"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        All templates
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex max-w-xl flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {template.public ? (
              <Chip tone="info" icon={<Globe aria-hidden="true" size={12} />}>
                Public
              </Chip>
            ) : null}
            {template.updated_at ? (
              <span className="text-[13px] text-muted">Changed {dayTime(template.updated_at)}</span>
            ) : null}
          </div>
          <h2 id="template-h" className="m-0 text-2xl font-extrabold tracking-[-0.01em]">
            {template.label}
          </h2>
          <p className="m-0 text-sm text-muted">{template.description}</p>
        </div>
        {replaced ? (
          <form action={resetTemplate}>
            <input type="hidden" name="template" value={template.key} />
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

      {template.args.length ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-lime-soft px-4 py-3 text-[13px] text-forest">
          <span className="font-semibold">Placeholders</span>
          {template.args.map((arg) => (
            <code
              key={arg}
              className="rounded-lg bg-surface px-2 py-0.5 font-mono text-xs font-semibold"
            >
              :{arg}
            </code>
          ))}
          <span className="text-forest-soft">are filled in wherever the text is used.</span>
        </div>
      ) : null}

      {images.map((field) => (
        <ImageFieldForm
          key={field.name}
          templateKey={template.key}
          field={field}
          version={template.updated_at}
        />
      ))}

      <TemplateForm key={`${template.key}-${String(notice ?? '')}`} template={template} />
    </Card>
  );
}
