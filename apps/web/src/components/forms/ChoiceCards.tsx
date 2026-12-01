import { cn } from '@agrobays/ui/web';
import type { LucideIcon } from 'lucide-react';

export type Choice = {
  value: string;
  label: string;
  detail: string;
  icon: LucideIcon;
  tone: string;
};

/**
 * A radio group drawn as cards with an icon, a label and one line on what the choice means.
 * With `multiple` the cards are checkboxes and `defaultValue` may list several values.
 */
export function ChoiceCards({
  name,
  legend,
  choices,
  defaultValue,
  error,
  columns = 'sm:grid-cols-2',
  multiple = false,
}: {
  name: string;
  legend: string;
  choices: Choice[];
  defaultValue?: string | string[];
  error?: string;
  columns?: string;
  multiple?: boolean;
}) {
  const selected = new Set(Array.isArray(defaultValue) ? defaultValue : [defaultValue]);

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-2 p-0 text-[13px] font-semibold text-ink-soft">{legend}</legend>
      <div className={cn('grid gap-3', columns)}>
        {choices.map(({ value, label, detail, icon: Icon, tone }) => (
          <label key={value} className="group relative flex cursor-pointer">
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              value={value}
              defaultChecked={selected.has(value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                'flex w-full items-start gap-3.5 rounded-2xl bg-subtle p-4 transition',
                'group-hover:bg-line-soft peer-checked:bg-forest peer-checked:text-white',
                'peer-focus-visible:shadow-[0_0_0_3px_rgba(196,235,107,.7)]',
              )}
            >
              <span
                aria-hidden="true"
                className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', tone)}
              >
                <Icon size={18} />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[15px] font-bold">{label}</span>
                <span className="text-[13px] leading-snug opacity-75">{detail}</span>
              </span>
            </span>
          </label>
        ))}
      </div>
      {error ? <span className="text-[13px] font-semibold text-danger-ink">{error}</span> : null}
    </fieldset>
  );
}
