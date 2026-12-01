import type { ReactNode } from 'react';

export function SectionHeading({
  id,
  children,
  aside,
}: {
  id: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id={id} className="m-0 text-lg font-bold">
        {children}
      </h2>
      {aside}
    </div>
  );
}
