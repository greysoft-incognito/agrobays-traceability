import { Egg } from 'lucide-react';
import { currentUser } from '@/lib/api';

export async function WorkspaceCard() {
  const user = await currentUser();

  return (
    <div className="flex items-center gap-3 rounded-[14px] bg-white/[.06] p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-amber text-forest">
        <Egg aria-hidden="true" size={18} />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-bold text-white">{user.tenant?.name ?? 'No workspace'}</span>
        <span className="truncate text-xs text-sage-dim">{user.tenant?.active_profile ?? 'No active profile'}</span>
      </div>
    </div>
  );
}

export function WorkspaceCardSkeleton() {
  return <div className="h-[60px] rounded-[14px] bg-white/[.06]" />;
}
