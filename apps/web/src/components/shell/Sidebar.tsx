import { Suspense } from 'react';
import { Logo } from '@/components/brand/Logo';
import { AccessPolicy } from '@/lib/access';
import { currentUser } from '@/lib/api';
import { NavLink, NavLinkView } from './NavLink';
import { navigation, type NavItem } from './navigation';
import { WorkspaceCard, WorkspaceCardSkeleton } from './WorkspaceCard';

export function Sidebar() {
  return (
    <div className="hidden w-[264px] shrink-0 bg-forest lg:block">
      <nav
        aria-label="Main"
        className="sticky top-0 flex h-dvh flex-col gap-1 overflow-y-auto px-4 py-6"
      >
        <div className="px-2 pt-1 pb-3">
          <Logo />
        </div>

        {navigation.map((group) => (
          <div key={group.section} className="flex flex-col gap-1">
            <span className="px-3 pt-4 pb-1.5 text-[11px] font-bold tracking-[.1em] text-label uppercase">
              {group.section}
            </span>
            {group.items.map((item) => (
              <SidebarLink key={item.href} item={item} />
            ))}
          </div>
        ))}

        <div className="mt-auto pt-6">
          <Suspense fallback={<WorkspaceCardSkeleton />}>
            <WorkspaceCard />
          </Suspense>
        </div>
      </nav>
    </div>
  );
}

/** Below the lg breakpoint the sidebar collapses into a scrolling strip of links. */
export function MobileNav() {
  return (
    <div className="bg-forest px-4 pt-4 pb-3 lg:hidden">
      <Logo />
      <nav aria-label="Main" className="-mx-4 mt-4 flex gap-1 overflow-x-auto px-4 pb-1">
        {navigation
          .flatMap((group) => group.items)
          .map((item) => (
            <SidebarLink key={item.href} item={item} compact />
          ))}
      </nav>
    </div>
  );
}

function SidebarLink({ item, compact }: { item: NavItem; compact?: boolean }) {
  if (item.staffOnly || item.platformOnly || item.clientAdminOnly) {
    return (
      <Suspense fallback={null}>
        <GatedLink item={item} compact={compact} />
      </Suspense>
    );
  }

  return <PlainLink item={item} compact={compact} />;
}

async function GatedLink({ item, compact }: { item: NavItem; compact?: boolean }) {
  const policy = AccessPolicy.for(await currentUser());
  const allowed =
    (!item.staffOnly || policy.canValidate) &&
    (!item.platformOnly || policy.canManageSettings) &&
    (!item.clientAdminOnly || policy.canSeeUsage);

  return allowed ? <PlainLink item={item} compact={compact} /> : null;
}

function PlainLink({ item, compact }: { item: NavItem; compact?: boolean }) {
  const Icon = item.icon;
  const props = {
    href: item.href,
    label: item.label,
    compact,
    icon: <Icon aria-hidden="true" size={18} strokeWidth={2} />,
  };

  return (
    <Suspense fallback={<NavLinkView {...props} active={false} />}>
      <NavLink {...props} />
    </Suspense>
  );
}
