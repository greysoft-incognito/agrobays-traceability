import { cn } from '@agrobays/ui/web';

/** An on/off row with a label and help text; submits `on` when checked. */
export function SwitchField({
  name,
  label,
  help,
  defaultChecked,
}: {
  name: string;
  label: string;
  help: string;
  defaultChecked?: boolean;
}) {
  const id = `field-${name}`;

  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-6 rounded-2xl bg-subtle px-5 py-4 transition-colors hover:bg-line-soft"
    >
      <span className="flex min-w-0 flex-col gap-1">
        <span className="text-[15px] font-bold text-ink">{label}</span>
        <span id={`${id}-help`} className="text-[13px] leading-normal text-muted">
          {help}
        </span>
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          id={id}
          name={name}
          type="checkbox"
          role="switch"
          defaultChecked={defaultChecked}
          aria-describedby={`${id}-help`}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            'h-7 w-12 rounded-full bg-line transition-colors peer-checked:bg-forest',
            'peer-focus-visible:shadow-[0_0_0_3px_rgba(196,235,107,.7)]',
            'after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform',
            'peer-checked:after:translate-x-5 peer-checked:after:bg-lime',
          )}
        />
      </span>
    </label>
  );
}
