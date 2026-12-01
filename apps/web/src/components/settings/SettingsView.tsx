import { Card, PageHeader, cn } from '@agrobays/ui/web';
import { ArrowLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Block, PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';
import { SettingsCatalog, type SettingGroup } from './SettingsCatalog';
import { SettingsForm } from './SettingsForm';

/**
 * Platform settings: groups on the left, the chosen group's form on the right. On small screens
 * the index shows only the list and a group page shows only its form.
 */
export async function SettingsView({
  group,
  mobile,
}: {
  group: SettingGroup;
  mobile: 'list' | 'form';
}) {
  if (!AccessPolicy.for(await currentUser()).canManageSettings) {
    notFound();
  }

  const entries = await guard((await api()).configurations.list());
  const Icon = group.icon;

  return (
    <>
      <PageHeader
        eyebrow="Settings for the whole platform. Secrets and API keys are not here."
        title="Settings"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card
          as="nav"
          aria-label="Settings groups"
          className={cn(
            'flex flex-col gap-1 p-3 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto lg:overscroll-contain',
            mobile === 'form' && 'hidden lg:flex',
          )}
        >
          {SettingsCatalog.groups.map((item) => {
            const ItemIcon = item.icon;
            const active = item.id === group.id;

            return (
              <Link
                key={item.id}
                href={routes.settings(item.id)}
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
                    active ? 'bg-lime text-forest' : 'bg-success-bg text-success-ink',
                  )}
                >
                  <ItemIcon size={20} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[15px] font-bold">{item.title}</span>
                  <span
                    className={cn(
                      'text-[13px] leading-snug',
                      active ? 'text-muted lg:text-[#C9D6CE]' : 'text-muted',
                    )}
                  >
                    {item.description}
                  </span>
                </span>
                <ChevronRight
                  aria-hidden="true"
                  size={18}
                  className="shrink-0 text-label lg:hidden"
                />
              </Link>
            );
          })}

          <p className="m-0 mt-2 flex items-start gap-2 rounded-2xl bg-subtle px-3.5 py-3 text-[13px] leading-snug text-muted">
            <ShieldCheck aria-hidden="true" size={16} className="mt-px shrink-0 text-success-ink" />
            Only platform admins see this page. Changes apply to every workspace at once.
          </p>
        </Card>

        <Card
          aria-labelledby="settings-group-h"
          className={cn('flex flex-col gap-5 p-5 sm:p-7', mobile === 'list' && 'hidden lg:flex')}
        >
          <Link
            href={routes.settings()}
            className="flex items-center gap-1.5 text-sm font-semibold text-muted lg:hidden"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            All settings
          </Link>

          <header className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-lime text-forest"
            >
              <Icon size={22} />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 id="settings-group-h" className="m-0 text-xl font-extrabold">
                {group.title}
              </h2>
              <p className="m-0 text-sm text-muted">{group.description}</p>
            </div>
          </header>

          <SettingsForm groupId={group.id} values={SettingsCatalog.valuesFor(group, entries)} />
        </Card>
      </div>
    </>
  );
}

export function SettingsSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="card flex flex-col gap-3 p-4">
          <Block className="h-16" />
          <Block className="h-16" />
        </div>
        <PanelSkeleton />
      </div>
    </>
  );
}
