import type { Commodity, DictionaryKey } from '@agrobays/api-client';
import { Card, Chip, PageHeader, SegmentedLinks, buttonClasses } from '@agrobays/ui/web';
import { ChevronRight, KeyRound, Lock, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { CommodityIcon } from '@/components/admin/CommodityIcon';
import { Pagination } from '@/components/common/Pagination';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FormAlert } from '@/components/forms/Field';
import { WorkspaceForm } from '@/components/workspace/WorkspaceForm';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayDate } from '@/lib/format';
import { environmentLabels, stageLabels, subjectLabels, valueTypeLabels } from '@/lib/labels';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Workspace setup' };

const tabs = ['general', 'commodities', 'fields', 'filing'] as const;

type Tab = (typeof tabs)[number];

const tabLabels: Record<Tab, string> = {
  general: 'General',
  commodities: 'Commodities',
  fields: 'Field data',
  filing: 'Filing',
};

export default function WorkspaceSetupPage({ searchParams }: PageProps<'/workspace'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[480px]" />
        </>
      }
    >
      <WorkspaceSetup searchParams={searchParams} />
    </Suspense>
  );
}

async function WorkspaceSetup({ searchParams }: Pick<PageProps<'/workspace'>, 'searchParams'>) {
  const policy = AccessPolicy.for(await currentUser());

  if (!policy.canSetUpWorkspace) {
    notFound();
  }

  const query = await searchParams;
  const shown = tabs.filter((key) => key !== 'filing' || policy.canManageFilingCredentials);
  const tab: Tab = shown.find((candidate) => candidate === query.tab) ?? 'general';
  const saved = typeof query.saved === 'string' ? query.saved : null;
  const page = Math.max(Number(query.page) || 1, 1);
  const actions: Partial<Record<Tab, { href: string; label: string }>> = {
    commodities: { href: routes.newCommodity, label: 'Add commodity' },
    fields: { href: routes.newField, label: 'Add field' },
  };
  const add = actions[tab];

  return (
    <>
      <PageHeader
        eyebrow="Commodities, field forms and defaults"
        title="Workspace setup"
        actions={
          add ? (
            <Link href={add.href} className={buttonClasses('primary')}>
              <Plus aria-hidden="true" size={18} className="text-lime" />
              {add.label}
            </Link>
          ) : null
        }
      />

      <SegmentedLinks
        label="Workspace setup"
        link={Link}
        active={tab}
        className="self-start"
        segments={shown.map((key) => ({
          key,
          label: tabLabels[key],
          href: key === 'general' ? routes.workspaceSetup() : routes.workspaceSetup(key),
        }))}
      />

      {saved ? <FormAlert tone="success">Saved {saved}.</FormAlert> : null}

      {tab === 'general' ? <General canEdit={policy.canEditWorkspace} /> : null}
      {tab === 'commodities' ? <Commodities /> : null}
      {tab === 'fields' ? <Fields page={page} /> : null}
      {tab === 'filing' ? <Filing /> : null}
    </>
  );
}

async function General({ canEdit }: { canEdit: boolean }) {
  const client = await api();
  const [workspace, profiles] = await Promise.all([
    guard(client.workspace.settings()),
    guard(client.profiles.list({ per_page: 50 })),
  ]);
  const names = new Map(profiles.data.map((profile) => [profile.slug, profile.name]));

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="p-5 sm:p-7">
        {canEdit ? (
          <WorkspaceForm workspace={workspace} profiles={profiles.data} />
        ) : (
          <dl className="m-0 grid gap-5">
            <Fact label="Workspace name" value={workspace.name} />
            <Fact
              label="Checked against by default"
              value={
                workspace.active_profile
                  ? (names.get(workspace.active_profile) ?? workspace.active_profile)
                  : 'None'
              }
            />
            <Fact label="Public crate lookup" value={workspace.public_lookup ? 'On' : 'Off'} />
            <p className="m-0 flex items-center gap-2 text-[13px] text-muted">
              <Lock aria-hidden="true" size={14} />
              Only client admins change these.
            </p>
          </dl>
        )}
      </Card>

      <Card tone="forest" as="aside" className="flex flex-col gap-4 p-6">
        <h2 className="m-0 text-base font-extrabold">Enabled profiles</h2>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {workspace.enabled_profiles.map((slug) => (
            <li
              key={slug}
              className="flex items-center justify-between gap-3 text-sm font-semibold"
            >
              {names.get(slug) ?? slug}
              {slug === workspace.active_profile ? <Chip tone="lime">Default</Chip> : null}
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
          The Agrobays team enables new destination profiles. Ask them when a buyer needs another
          market.
        </p>
      </Card>
    </div>
  );
}

async function Filing() {
  const pathways = await guard((await api()).submissions.pathways());

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {pathways.data.map((pathway) => (
        <Card key={pathway.pathway} className="flex flex-col gap-4 p-5">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-lime text-forest">
              <KeyRound aria-hidden="true" size={22} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h2 className="m-0 truncate text-base font-extrabold">{pathway.label}</h2>
              <span className="text-[13px] text-muted">
                {pathway.configured && pathway.environment
                  ? `Files to ${(environmentLabels[pathway.environment] ?? pathway.environment).toLowerCase()}`
                  : 'No credentials saved'}
                {pathway.updated_at ? ` · saved ${dayDate(pathway.updated_at)}` : null}
              </span>
            </div>
            <Link
              href={routes.filingCredentials(pathway.pathway)}
              className={buttonClasses('soft', 'h-10 px-4 text-sm')}
            >
              {pathway.configured ? 'Replace' : 'Set up'}
            </Link>
          </div>
          {pathway.configured ? (
            <Chip tone="success" className="self-start">
              Ready to file
            </Chip>
          ) : (
            <Chip tone="warning" className="self-start">
              Documents cannot be filed yet
            </Chip>
          )}
        </Card>
      ))}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-[13px] font-semibold text-muted">{label}</dt>
      <dd className="m-0 text-[15px] font-bold">{value}</dd>
    </div>
  );
}

async function Commodities() {
  const commodities = await guard((await api()).commodities.list({ per_page: 50 }));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {commodities.data.map((commodity) => (
        <CommodityCard key={commodity.key} commodity={commodity} />
      ))}
    </div>
  );
}

function CommodityCard({ commodity }: { commodity: Commodity }) {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-lime text-forest">
          <CommodityIcon commodity={commodity.key} size={22} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="m-0 truncate text-base font-extrabold">{commodity.name}</h2>
          <span className="text-[13px] text-muted">
            <span className="font-mono">{commodity.key}</span> · counted in {commodity.unit}
            {commodity.pieces_per_unit
              ? ` of ${commodity.pieces_per_unit} ${commodity.piece_name ?? 'pieces'}`
              : null}
          </span>
        </div>
        <Link
          href={routes.commodity(commodity.key)}
          className={buttonClasses('soft', 'h-10 px-4 text-sm')}
        >
          Edit
        </Link>
      </div>
      {commodity.grades.length ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-muted">Grades</span>
          {commodity.grades.map((grade) => (
            <Chip key={grade}>{grade}</Chip>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-1.5">
        {commodity.stages.map((stage) => (
          <Chip key={stage} tone="success">
            {stageLabels[stage as keyof typeof stageLabels] ?? stage}
          </Chip>
        ))}
      </div>
    </Card>
  );
}

async function Fields({ page }: { page: number }) {
  const client = await api();
  const [dictionary, profiles] = await Promise.all([
    guard(client.profiles.dictionary({ page, per_page: 50 })),
    guard(client.profiles.list({ per_page: 50 })),
  ]);
  const owners = new Map(profiles.data.map((profile) => [profile.slug, profile.name]));
  const groups: { group: string; keys: DictionaryKey[] }[] = [];

  for (const key of dictionary.data) {
    const existing = groups.find((entry) => entry.group === key.group);

    if (existing) {
      existing.keys.push(key);
    } else {
      groups.push({ group: key.group, keys: [key] });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {groups.map(({ group, keys }) => (
        <Card key={group} className="flex flex-col gap-1 p-3 sm:p-4">
          <h2 className="m-0 px-3 pt-2 pb-1 text-[13px] font-bold tracking-[.06em] text-muted uppercase">
            {group}
          </h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {keys.map((key) => (
              <FieldRow key={key.key} field={key} owner={owners.get(key.owner) ?? key.owner} />
            ))}
          </ul>
        </Card>
      ))}
      <Pagination
        meta={dictionary.meta}
        noun="fields"
        href={(next) => `${routes.workspaceSetup('fields')}&page=${next}`}
      />
    </div>
  );
}

function FieldRow({ field, owner }: { field: DictionaryKey; owner: string }) {
  const editable = field.owner === 'core';
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[15px] font-bold text-ink">{field.label}</span>
        <span className="truncate text-[13px] text-muted">
          <span className="font-mono">{field.key}</span> · {valueTypeLabels[field.value_type]}
          {field.unit ? ` in ${field.unit}` : null} · on{' '}
          {field.subjects
            .map((subject) => subjectLabels[subject as keyof typeof subjectLabels] ?? subject)
            .join(', ')
            .toLowerCase()}
        </span>
      </span>
      {field.value_type === 'enum' ? (
        <span className="hidden max-w-[40%] flex-wrap justify-end gap-1 md:flex">
          {field.options.slice(0, 4).map((option) => (
            <Chip key={option}>{option}</Chip>
          ))}
        </span>
      ) : null}
      {editable ? (
        <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-label" />
      ) : (
        <Chip tone="info" icon={<Lock aria-hidden="true" size={12} />}>
          From {owner}
        </Chip>
      )}
    </>
  );

  return (
    <li>
      {editable ? (
        <Link
          href={routes.field(field.key)}
          className="flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-subtle"
        >
          {body}
        </Link>
      ) : (
        <div className="flex items-center gap-4 px-3 py-3">{body}</div>
      )}
    </li>
  );
}
