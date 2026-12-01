import { Bell, Search } from 'lucide-react';
import { Suspense } from 'react';
import { UserMenu, UserMenuSkeleton } from './UserMenu';

export function TopBar() {
  return (
    <div className="flex items-center justify-between gap-3">
      <form action="/search" role="search" className="min-w-0 flex-1 sm:flex-[0_1_420px]">
        <label className="flex h-12 items-center gap-2.5 rounded-[14px] bg-surface px-4 text-muted shadow-control focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]">
          <Search aria-hidden="true" size={18} />
          <span className="sr-only">Search by batch or crate code</span>
          <input
            name="q"
            placeholder="Search batch or crate code"
            className="h-full min-w-0 flex-1 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
        </label>
      </form>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Notifications"
          className="flex size-11 cursor-pointer items-center justify-center rounded-[14px] bg-surface text-ink shadow-control hover:bg-subtle"
        >
          <Bell aria-hidden="true" size={18} />
        </button>
        <Suspense fallback={<UserMenuSkeleton />}>
          <UserMenu />
        </Suspense>
      </div>
    </div>
  );
}
