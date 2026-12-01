import type { Actor, PaginationMeta } from '@agrobays/api-client';
import { Card, Chip, cn, initialsOf } from '@agrobays/ui/web';
import { Lock } from 'lucide-react';
import { Pagination } from '@/components/common/Pagination';
import { dayDate } from '@/lib/format';
import { roleLabels } from './labels';

const avatarTones = ['bg-success-bg text-success-ink', 'bg-info-bg text-info-ink', 'bg-lime-soft text-forest-soft'];

export function ActorList({
  actors,
  meta,
  pageHref,
}: {
  actors: Actor[];
  meta: PaginationMeta;
  pageHref: (page: number) => string;
}) {
  return (
    <Card aria-label="Actors" className="flex flex-col gap-0.5 overflow-x-auto p-3">
      <ul className="m-0 flex min-w-[720px] list-none flex-col gap-0.5 p-0">
        {actors.map((actor, index) => {
          const pending = actor.verification_status !== 'verified';

          return (
            <li
              key={actor.id}
              className={cn(
                'grid grid-cols-[48px_minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl px-4 py-3.5',
                pending ? 'bg-[#FFFAEE]' : 'hover:bg-subtle',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-11 items-center justify-center rounded-[14px] text-sm font-extrabold',
                  pending ? 'bg-warning-bg text-warning-ink' : avatarTones[index % avatarTones.length],
                )}
              >
                {initialsOf(actor.display_name)}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[15px] font-bold">{actor.display_name}</span>
                <span className="font-mono text-xs text-muted">
                  {actor.code}
                  {actor.identified ? ` · ${actor.pseudonym}` : ''}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {actor.roles.map((role) => (
                  <Chip key={role}>{roleLabels[role]}</Chip>
                ))}
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[13px] text-ink-soft">{actor.site_name ?? 'No site'}</span>
                <span className="text-xs text-muted">{actor.can_sign_in ? 'App sign-in' : 'No sign-in yet'}</span>
              </div>
              {pending ? (
                <Chip tone={actor.verification_status === 'rejected' ? 'danger' : 'warning'}>
                  {actor.verification_status === 'rejected' ? 'Rejected' : 'Unverified'}
                </Chip>
              ) : (
                <Chip tone="success">
                  Verified{actor.verified_at ? ` ${dayDate(actor.verified_at).slice(4)}` : ''}
                </Chip>
              )}
            </li>
          );
        })}
      </ul>
      <Pagination meta={meta} href={pageHref} noun="actors" />
      <p className="m-0 flex items-center gap-2.5 px-4 pt-3 pb-2 text-[13px] text-muted">
        <Lock aria-hidden="true" size={15} className="shrink-0 text-forest-soft" />
        Legal names, phone numbers and ID documents are stored separately and encrypted. External
        viewers only see pseudonyms.
      </p>
    </Card>
  );
}
