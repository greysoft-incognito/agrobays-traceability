import { Suspense } from 'react';
import { Logo } from '@/components/brand/Logo';
import { NavLink } from './NavLink';
import { navigation, type NavItem } from './navigation';
import { WorkspaceCard, WorkspaceCardSkeleton } from './WorkspaceCard';

export function Sidebar() {
  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-dvh w-[264px] shrink-0 flex-col gap-1 overflow-y-auto bg-forest px-4 py-6 lg:flex"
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
  );
}

/** Below the lg breakpoint the sidebar collapses into a scrolling strip of links. */
export function MobileNav() {
  return (
    <div className="bg-forest px-4 pt-4 pb-3 lg:hidden">
      <Logo />
      <nav aria-label="Main" className="-mx-4 mt-4 flex gap-1 overflow-x-auto px-4 pb-1">
        {navigation.flatMap((group) => group.items).map((item) => (
          <SidebarLink key={item.href} item={item} compact />
        ))}
      </nav>
    </div>
  );
}

function SidebarLink({ item, compact }: { item: NavItem; compact?: boolean }) {
  const Icon = item.icon;

  return (
    <NavLink
      href={item.href}
      label={item.label}
      compact={compact}
      icon={<Icon aria-hidden="true" size={18} strokeWidth={2} />}
    />
  );
}
