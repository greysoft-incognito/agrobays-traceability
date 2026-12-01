import type { Profile, ProfileVersion } from '@agrobays/api-client';
import { Card, Chip, PageHeader, cn } from '@agrobays/ui/web';
import { BookOpen, Home, Leaf, Lock, ShieldCheck, Trees, TriangleAlert, type LucideIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Block, PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { api, guard } from '@/lib/api';

export const metadata: Metadata = { title: 'Destination profiles' };

const profileIcons: Record<string, LucideIcon> = {
  'domestic-movement': Home,
  'eu-deforestation': Trees,
  'us-food-safety': ShieldCheck,
};

const iconTones = ['bg-info-bg text-info-ink', 'bg-warning-bg text-warning-ink'];

export default function ProfilesPage({ searchParams }: PageProps<'/profiles'>) {
  return (
    <Suspense fallback={<ProfilesSkeleton />}>
      <Profiles searchParams={searchParams} />
    </Suspense>
  );
}

async function Profiles({ searchParams }: Pick<PageProps<'/profiles'>, 'searchParams'>) {
  const query = await searchParams;
  const client = await api();
  const [profiles, dictionary] = await Promise.all([
    guard(client.profiles.list({ per_page: 50 })),
    guard(client.profiles.dictionary({ per_page: 100 })),
  ]);
  const built = profiles.data.filter((profile) => profile.latest_version_id);
  const selected =
    built.find((profile) => profile.slug === query.profile) ??
    built.find((profile) => profile.status === 'enabled') ??
    built[0];
  const version = selected?.latest_version_id ? await guard(client.profiles.version(selected.latest_version_id)) : null;

  return (
    <>
      <PageHeader eyebrow="Destination profile framework · authored by Agrobays" title="Destination profiles" />

      <section aria-label="Profile library" className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {profiles.data.map((profile, index) => (
          <ProfileCard
            key={profile.slug}
            profile={profile}
            toneIndex={index}
            selected={profile.slug === selected?.slug}
          />
        ))}
      </section>

      {version ? <ContractCard version={version} /> : null}

      <Card aria-labelledby="dict-h" className="flex flex-col gap-4 p-7">
        <div className="flex flex-col gap-1">
          <h2 id="dict-h" className="m-0 text-lg font-bold">
            Data dictionary for this workspace
          </h2>
          <span className="text-[13px] text-muted">
            Stored as facts, never as core columns. Field app forms are built from these keys.
          </span>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {dictionary.data.map((entry) => (
            <li
              key={entry.key}
              title={`${entry.label} · ${entry.value_type} · ${entry.owner}`}
              className="inline-flex h-8 items-center rounded-[10px] bg-canvas px-3 font-mono text-xs font-semibold text-ink-soft"
            >
              {entry.key}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

function ProfileCard({ profile, toneIndex, selected }: { profile: Profile; toneIndex: number; selected: boolean }) {
  const Icon = profileIcons[profile.slug] ?? Leaf;
  const enabled = profile.status === 'enabled';

  const card = (
    <Card
      tone={enabled ? 'forest' : 'surface'}
      as="article"
      className={cn('flex h-full flex-col gap-3.5 p-6', selected && 'ring-2 ring-lime ring-offset-2 ring-offset-canvas')}
    >
      <div className="flex items-center justify-between">
        <span
          aria-hidden="true"
          className={cn(
            'flex size-11 items-center justify-center rounded-[14px]',
            enabled ? 'bg-lime text-forest' : iconTones[toneIndex % iconTones.length],
          )}
        >
          <Icon size={20} />
        </span>
        <Chip className={enabled ? 'bg-lime/[.18] text-lime' : undefined}>{profile.status_label}</Chip>
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="m-0 text-xl font-extrabold">{profile.name}</h2>
        <span className={cn('font-mono text-xs', enabled ? 'text-sage' : 'text-muted')}>{profile.version_label}</span>
      </div>
      <p className={cn('m-0 text-sm leading-relaxed', enabled ? 'text-[#C9D6CE]' : 'text-muted')}>
        {profile.description}
      </p>
    </Card>
  );

  if (!profile.latest_version_id) {
    return card;
  }

  return (
    <Link
      href={`/profiles?profile=${encodeURIComponent(profile.slug)}`}
      aria-current={selected ? 'true' : undefined}
      aria-label={`Show the ${profile.name} contract`}
      className="rounded-card"
      scroll={false}
    >
      {card}
    </Link>
  );
}

function ContractCard({ version }: { version: ProfileVersion }) {
  const parts = [
    { title: 'Identity', body: version.contract.identity },
    { title: 'Minimum data', body: version.contract.minimum_data },
    { title: 'Rules', body: version.contract.rules, mono: true },
    { title: 'Output', body: version.contract.output },
    { title: 'Submission', body: version.contract.submission },
  ];
  const next = (Number(version.version) + 0.1).toFixed(1);
  const sources = Object.entries(version.contract.sources ?? {});
  const advice = version.contract.advisor_review ?? [];

  return (
    <Card aria-labelledby="contract-h" className="flex flex-col gap-[18px] p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="contract-h" className="m-0 text-lg font-bold">
            {version.name} v{version.version} · the five-part contract
          </h2>
          <span className="text-[13px] text-muted">
            Read-only. A change means publishing v{next}; past checks stay pinned to v{version.version}.
          </span>
        </div>
        {version.locked ? <Chip icon={<Lock aria-hidden="true" size={13} />}>Locked version</Chip> : null}
      </div>
      <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3 p-0">
        {parts.map((part, index) => (
          <li key={part.title} className="flex flex-col gap-2.5 rounded-2xl bg-subtle p-[18px]">
            <span className="flex size-7 items-center justify-center rounded-[9px] bg-forest text-[13px] font-extrabold text-lime">
              {index + 1}
            </span>
            <span className="font-bold">{part.title}</span>
            {Array.isArray(part.body) ? (
              <ul className="m-0 list-none p-0 font-mono text-[11px] leading-[1.7] text-ink-soft">
                {part.body.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            ) : (
              <span className="text-[13px] leading-normal text-muted">{part.body}</span>
            )}
          </li>
        ))}
      </ol>
      {sources.length ? (
        <section aria-labelledby="sources-h" className="flex flex-col gap-3">
          <h3 id="sources-h" className="m-0 flex items-center gap-2 text-[15px] font-bold">
            <BookOpen aria-hidden="true" size={17} className="text-forest-soft" />
            Where each rule comes from
          </h3>
          <dl className="m-0 grid grid-cols-[minmax(160px,max-content)_1fr] gap-x-5 gap-y-2.5">
            {sources.map(([rule, citation]) => (
              <div key={rule} className="contents">
                <dt className="font-mono text-xs leading-6 font-semibold text-ink-soft">{rule}</dt>
                <dd className="m-0 text-[13px] leading-6 text-muted">{citation}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      {advice.length ? (
        <section aria-labelledby="advice-h" className="flex flex-col gap-3 rounded-2xl bg-warning-bg/60 p-5">
          <h3 id="advice-h" className="m-0 flex items-center gap-2 text-[15px] font-bold text-warning-ink">
            <TriangleAlert aria-hidden="true" size={17} />
            For a compliance advisor to confirm
          </h3>
          <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-[13px] leading-relaxed text-ink-soft">
            {advice.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </Card>
  );
}

function ProfilesSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {[0, 1, 2].map((key) => (
          <Block key={key} className="h-[200px] rounded-card" />
        ))}
      </div>
      <PanelSkeleton />
    </>
  );
}
