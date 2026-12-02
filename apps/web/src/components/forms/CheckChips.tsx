import { cn } from '@agrobays/ui/web';
import { Check } from 'lucide-react';

/** A compact checkbox group drawn as pills. Disabled groups show the saved choice only. */
export function CheckChips({
  name,
  legend,
  options,
  defaultValue = [],
  error,
  help,
  disabled,
}: {
  name: string;
  legend: string;
  options: { value: string; label: string }[];
  defaultValue?: string[];
  error?: string;
  help?: string;
  disabled?: boolean;
}) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" disabled={disabled}>
      <legend className="mb-2 p-0 text-[13px] font-semibold text-ink-soft">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className="group relative flex cursor-pointer">
            <input
              type="checkbox"
              name={name}
              value={option.value}
              defaultChecked={defaultValue.includes(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                'flex h-10 items-center gap-2 rounded-full bg-subtle px-4 text-sm font-semibold text-ink-soft transition',
                'group-hover:bg-line-soft peer-checked:bg-forest peer-checked:text-white',
                'peer-focus-visible:shadow-[0_0_0_3px_rgba(196,235,107,.7)] peer-disabled:cursor-default peer-disabled:opacity-70',
                '[&>svg]:hidden peer-checked:[&>svg]:block',
              )}
            >
              <Check aria-hidden="true" size={14} className="text-lime" />
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {help && !error ? <span className="text-[13px] leading-snug text-muted">{help}</span> : null}
      {error ? <span className="text-[13px] font-semibold text-danger-ink">{error}</span> : null}
    </fieldset>
  );
}
