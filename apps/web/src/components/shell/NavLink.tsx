'use client';

import { cn } from '@agrobays/ui/web';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

function isActive(pathname: string, href: string): boolean {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLink({
  href,
  label,
  icon,
  compact = false,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  compact?: boolean;
}) {
  const pathname = usePathname();
  const active = isActive(pathname, href);

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-xl text-sm whitespace-nowrap transition-colors',
        compact ? 'h-10 px-3' : 'px-3 py-[11px]',
        active
          ? 'bg-lime font-bold text-forest'
          : 'font-medium text-sage hover:bg-white/[.06] hover:text-white',
      )}
    >
      {icon}
      {label}
    </Link>
  );
}
