import { LogOut } from 'lucide-react';
import { logout } from '@/app/login/actions';
import { currentUser } from '@/lib/api';

const levelLabels = {
  producer: 'Producer',
  client_admin: 'Client admin',
  buyer_auditor: 'Buyer or auditor',
  operator: 'Agrobays operator',
};

export async function UserMenu() {
  const user = await currentUser();

  return (
    <details className="group relative">
      <summary
        aria-label={`Account menu for ${user.name}`}
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-[14px] bg-forest-soft text-sm font-bold text-white [&::-webkit-details-marker]:hidden"
      >
        {user.initials}
      </summary>
      <div className="card absolute right-0 z-20 mt-2 flex w-64 flex-col gap-1 p-2">
        <div className="flex flex-col gap-0.5 px-3 py-2.5">
          <span className="text-sm font-bold">{user.name}</span>
          <span className="truncate text-[13px] text-muted">{user.email}</span>
          <span className="text-[13px] text-muted">{levelLabels[user.access_level]}</span>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-danger-ink hover:bg-danger-soft"
          >
            <LogOut aria-hidden="true" size={17} />
            Sign out
          </button>
        </form>
      </div>
    </details>
  );
}

export function UserMenuSkeleton() {
  return <span className="skeleton size-11 rounded-[14px]" />;
}
