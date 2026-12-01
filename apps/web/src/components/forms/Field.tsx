import { cn } from '@agrobays/ui/web';
import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

const control =
  'flex min-h-12 items-center gap-3 rounded-2xl bg-subtle px-4 text-muted transition-shadow focus-within:bg-surface focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]';
const invalid = 'bg-danger-soft shadow-[0_0_0_2px_rgba(161,42,32,.25)]';
const input =
  'h-12 min-w-0 flex-1 border-0 bg-transparent text-[15px] font-medium text-ink outline-none placeholder:text-label';

type FrameProps = {
  id: string;
  label: string;
  help?: string;
  error?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
};

/** Label, help text and error around one form control. */
export function FieldFrame({ id, label, help, error, optional, className, children }: FrameProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <label
        htmlFor={id}
        className="flex items-baseline gap-2 text-[13px] font-semibold text-ink-soft"
      >
        {label}
        {optional ? <span className="font-medium text-label">Optional</span> : null}
      </label>
      {children}
      {help && !error ? (
        <span id={`${id}-help`} className="text-[13px] leading-snug text-muted">
          {help}
        </span>
      ) : null}
      {error ? (
        <span id={`${id}-error`} className="text-[13px] font-semibold text-danger-ink">
          {error}
        </span>
      ) : null}
    </div>
  );
}

type TextFieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'name'> & {
  name: string;
  label: string;
  help?: string;
  error?: string;
  icon?: ReactNode;
  suffix?: ReactNode;
  optional?: boolean;
  frameClassName?: string;
};

export function TextField({
  name,
  label,
  help,
  error,
  icon,
  suffix,
  optional,
  frameClassName,
  className,
  ...rest
}: TextFieldProps) {
  const id = `field-${name}`;

  return (
    <FieldFrame
      id={id}
      label={label}
      help={help}
      error={error}
      optional={optional}
      className={frameClassName}
    >
      <div className={cn(control, error && invalid)}>
        {icon}
        <input
          id={id}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined}
          className={cn(input, className)}
          {...rest}
        />
        {suffix}
      </div>
    </FieldFrame>
  );
}

type SelectFieldProps = Omit<ComponentPropsWithoutRef<'select'>, 'id' | 'name'> & {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  help?: string;
  error?: string;
  icon?: ReactNode;
  optional?: boolean;
  placeholder?: string;
  frameClassName?: string;
};

export function SelectField({
  name,
  label,
  options,
  help,
  error,
  icon,
  optional,
  placeholder,
  frameClassName,
  ...rest
}: SelectFieldProps) {
  const id = `field-${name}`;

  return (
    <FieldFrame
      id={id}
      label={label}
      help={help}
      error={error}
      optional={optional}
      className={frameClassName}
    >
      <div className={cn(control, error && invalid)}>
        {icon}
        <select
          id={id}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined}
          className={cn(input, 'cursor-pointer')}
          {...rest}
        >
          {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </FieldFrame>
  );
}

type TextAreaFieldProps = Omit<ComponentPropsWithoutRef<'textarea'>, 'id' | 'name'> & {
  name: string;
  label: string;
  help?: string;
  error?: string;
  optional?: boolean;
  frameClassName?: string;
};

export function TextAreaField({
  name,
  label,
  help,
  error,
  optional,
  frameClassName,
  className,
  ...rest
}: TextAreaFieldProps) {
  const id = `field-${name}`;

  return (
    <FieldFrame
      id={id}
      label={label}
      help={help}
      error={error}
      optional={optional}
      className={frameClassName}
    >
      <div className={cn(control, 'items-start py-3', error && invalid)}>
        <textarea
          id={id}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined}
          className={cn(
            'min-h-24 min-w-0 flex-1 resize-y border-0 bg-transparent text-[15px] leading-relaxed font-medium text-ink outline-none placeholder:text-label',
            className,
          )}
          {...rest}
        />
      </div>
    </FieldFrame>
  );
}

/** A form-level message: red for a failure, green for a success. */
export function FormAlert({
  tone = 'error',
  children,
}: {
  tone?: 'error' | 'success';
  children: ReactNode;
}) {
  const Icon = tone === 'error' ? CircleAlert : CircleCheck;

  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'm-0 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold',
        tone === 'error' ? 'bg-danger-bg text-danger-ink' : 'bg-success-bg text-success-ink',
      )}
    >
      <Icon aria-hidden="true" size={18} className="mt-px shrink-0" />
      <span>{children}</span>
    </p>
  );
}
