import type { ReactNode } from 'react';

export function KeyValueList({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="m-0 flex flex-col">
      {rows.map((row, index) => (
        <div
          key={row.label}
          className={
            'flex justify-between gap-4 py-3 text-sm' +
            (index === rows.length - 1 ? '' : ' border-b border-line-soft')
          }
        >
          <dt className="text-muted">{row.label}</dt>
          <dd className="m-0 text-right font-semibold">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
