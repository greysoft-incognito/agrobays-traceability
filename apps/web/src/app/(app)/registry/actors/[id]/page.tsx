import type { ApiActor, DictionaryKey, Fact, Origin } from '@agrobays/api-client';
import { Card, Chip, buttonClasses, cn, initialsOf } from '@agrobays/ui/web';
import { FileText, IdCard, Lock, MapPin, MapPinPlus, Paperclip, Phone, UserRoundCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FormAlert } from '@/components/forms/Field';
import { ActorSettingsForm } from '@/components/registry/ActorSettingsForm';
import { BackHeader } from '@/components/registry/BackHeader';
import { FactForm } from '@/components/registry/FactForm';
import { roleLabels, verificationLooks } from '@/components/registry/labels';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { dayDate } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Actor' };

export default function ActorPage({ params, searchParams }: PageProps<'/registry/actors/[id]'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[640px]" />
        </>
      }
    >
      <ActorDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ActorDetail({
  params,
  searchParams,
}: Pick<PageProps<'/registry/actors/[id]'>, 'params' | 'searchParams'>) {
  if (!AccessPolicy.for(await currentUser()).canManageRegistry) {
    notFound();
  }

  const { id } = await params;
  const { notice } = await searchParams;
  const client = await api();
  const [actor, sites, facts, dictionary, origins] = await Promise.all([
    guard(client.actors.find(id)),
    guard(client.sites.list({ per_page: 100 })),
    guard(
      client.facts.list({ subject_type: 'actor', subject_id: id, current: true, per_page: 50 }),
    ),
    guard(client.profiles.dictionary({ per_page: 100 })),
    guard(client.origins.list({ actor_id: id, per_page: 20 })),
  ]);
  const keys = dictionary.data.filter((key) => key.subjects.includes('actor'));
  const name = actor.identity?.legal_name ?? `Actor ${actor.pseudonym}`;
  const look = verificationLooks[actor.verification_status];

  return (
    <>
      <BackHeader href={routes.registry('actors')} back="Actors and origins" title={name}>
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone={look.tone}>
            {look.label}
            {actor.verified_at && actor.verification_status === 'verified'
              ? ` ${dayDate(actor.verified_at).slice(4)}`
              : ''}
          </Chip>
          {actor.roles.map((role) => (
            <Chip key={role}>{roleLabels[role]}</Chip>
          ))}
        </div>
      </BackHeader>

      {notice === 'registered' ? (
        <FormAlert tone="success">
          {name} is registered as {actor.code}. Verify them once their documents are checked.
        </FormAlert>
      ) : null}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card aria-labelledby="profile-h" className="flex flex-col gap-5 p-5 sm:p-7">
            <h2 id="profile-h" className="m-0 text-lg font-bold">
              Registry record
            </h2>
            <ActorSettingsForm actor={actor} sites={sites.data} />
          </Card>

          <Card aria-labelledby="facts-h" className="flex flex-col gap-5 p-5 sm:p-7">
            <div className="flex flex-col gap-1">
              <h2 id="facts-h" className="m-0 text-lg font-bold">
                Facts
              </h2>
              <p className="m-0 text-sm text-muted">
                Values from the data dictionary. A new value for the same field replaces the old one
                and both stay on record.
              </p>
            </div>
            <FactList facts={facts.data} keys={dictionary.data} />
            {keys.length ? (
              <FactForm subjectType="actor" subjectId={actor.id} keys={keys} />
            ) : (
              <p className="m-0 rounded-2xl bg-subtle px-4 py-3 text-sm text-muted">
                The data dictionary has no fields for actors yet.
              </p>
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Identity actor={actor} />
          <Origins actorId={actor.id} origins={origins.data} total={origins.meta.total} />
        </div>
      </div>
    </>
  );
}

function Identity({ actor }: { actor: ApiActor }) {
  const documents = (actor.identity?.documents ?? []) as { kind: string; number: string }[];

  return (
    <Card tone="forest" as="aside" aria-labelledby="identity-h" className="flex flex-col gap-5 p-6">
      <div className="flex items-center gap-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-lime text-base font-extrabold text-forest">
          {initialsOf(actor.identity?.legal_name ?? actor.pseudonym)}
        </span>
        <div className="flex min-w-0 flex-col">
          <h2 id="identity-h" className="m-0 text-base font-extrabold">
            Identity
          </h2>
          <span className="font-mono text-xs text-[#C9D6CE]">
            {actor.code} · {actor.pseudonym}
          </span>
        </div>
      </div>

      <dl className="m-0 flex flex-col gap-3">
        <Row icon={IdCard} label="Legal name" value={actor.identity?.legal_name ?? 'Not given'} />
        <Row icon={Phone} label="Phone" value={actor.identity?.phone ?? 'Not given'} />
        <Row
          icon={UserRoundCheck}
          label="App sign-in"
          value={actor.user_id ? 'Linked to a member' : 'Not linked'}
        />
        {documents.map((document, index) => (
          <Row
            key={`${document.kind}-${index}`}
            icon={FileText}
            label={document.kind}
            value={document.number}
            mono
          />
        ))}
      </dl>

      <p className="m-0 flex items-start gap-2 rounded-2xl bg-white/[.06] px-3.5 py-3 text-[13px] leading-snug text-[#C9D6CE]">
        <Lock aria-hidden="true" size={15} className="mt-px shrink-0 text-lime" />
        Encrypted at rest. Buyers and the public only ever see the pseudonym.
      </p>
    </Card>
  );
}

function Origins({
  actorId,
  origins,
  total,
}: {
  actorId: string;
  origins: Origin[];
  total: number;
}) {
  return (
    <Card aria-labelledby="origins-h" className="flex flex-col gap-3 p-5">
      <h2 id="origins-h" className="m-0 px-1 text-base font-bold">
        Origins · {total}
      </h2>
      {origins.length ? (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {origins.map((origin) => (
            <li key={origin.id} className="flex items-center gap-3 rounded-2xl px-1 py-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success-bg text-success-ink">
                <MapPin aria-hidden="true" size={18} />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-bold">{origin.name}</span>
                <span className="text-xs text-muted">
                  <span className="font-mono">{origin.code}</span> · {origin.kind_label}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 px-1 text-sm text-muted">No farms or plots mapped yet.</p>
      )}
      <Link href={routes.newOrigin(actorId)} className={buttonClasses('soft', 'h-11')}>
        <MapPinPlus aria-hidden="true" size={16} />
        Register origin
      </Link>
    </Card>
  );
}

function Row({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: typeof IdCard;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[.08] text-lime">
        <Icon aria-hidden="true" size={16} />
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs text-sage-dim">{label}</dt>
        <dd className={cn('m-0 truncate text-sm font-semibold', mono && 'font-mono')}>{value}</dd>
      </div>
    </div>
  );
}

function FactList({ facts, keys }: { facts: Fact[]; keys: DictionaryKey[] }) {
  if (!facts.length) {
    return (
      <p className="m-0 rounded-2xl bg-subtle px-4 py-3 text-sm text-muted">
        No facts recorded yet.
      </p>
    );
  }

  return (
    <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
      {facts.map((fact) => {
        const key = keys.find((candidate) => candidate.key === fact.key);

        return (
          <li key={fact.id} className="flex flex-col gap-1 rounded-2xl bg-subtle px-4 py-3">
            <span className="text-xs font-semibold text-muted">{key?.label ?? fact.key}</span>
            <span className="text-[15px] font-bold">
              {typeof fact.value === 'boolean' ? (fact.value ? 'Yes' : 'No') : String(fact.value)}
              {fact.unit ? <span className="font-semibold text-muted"> {fact.unit}</span> : null}
            </span>
            <span className="flex flex-wrap items-center gap-x-3 text-xs text-label">
              Recorded {dayDate(fact.recorded_at)}
              {fact.evidence_id ? (
                <a
                  href={routes.attachment(fact.evidence_id)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-forest-soft hover:text-forest"
                >
                  <Paperclip aria-hidden="true" size={12} />
                  Evidence
                </a>
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
