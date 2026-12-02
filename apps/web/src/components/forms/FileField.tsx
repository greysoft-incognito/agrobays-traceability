'use client';

import { cn } from '@agrobays/ui/web';
import { FileText, ImageUp, X } from 'lucide-react';
import { useRef, useState } from 'react';

function sizeLabel(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(Math.round(bytes / 1024), 1)} KB`;
}

/** A file picker drawn as a drop area that shows the chosen file and lets it be cleared. */
export function FileField({
  name,
  label,
  help,
  accept,
  error,
  optional = true,
  prompt = 'Add a photo or PDF',
  hint = 'JPG, PNG, WebP, HEIC or PDF up to 10 MB',
}: {
  name: string;
  label: string;
  help?: string;
  accept?: string;
  error?: string;
  optional?: boolean;
  prompt?: string;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; size: number; pdf: boolean } | null>(null);
  const id = `field-${name}`;
  const Icon = file?.pdf ? FileText : ImageUp;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className="flex items-baseline gap-2 text-[13px] font-semibold text-ink-soft">
        {label}
        {optional ? <span className="font-medium text-label">Optional</span> : null}
      </span>
      <div
        className={cn(
          'relative flex min-h-14 items-center gap-3 rounded-2xl border-2 border-dashed border-line bg-subtle px-4 py-2.5 transition-colors',
          'focus-within:border-lime hover:bg-line-soft',
          file && 'border-solid border-transparent bg-success-bg',
          error && 'border-danger-ink/40 bg-danger-soft',
        )}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-forest">
          <Icon aria-hidden="true" size={18} />
        </span>
        <label
          htmlFor={id}
          className="flex min-w-0 flex-1 cursor-pointer flex-col after:absolute after:inset-0"
        >
          <span className="truncate text-sm font-bold text-ink">{file ? file.name : prompt}</span>
          <span className="text-xs text-muted">{file ? sizeLabel(file.size) : hint}</span>
        </label>
        <input
          ref={input}
          id={id}
          name={name}
          type="file"
          accept={accept}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : help ? `${id}-help` : undefined}
          className="sr-only"
          onChange={(event) => {
            const chosen = event.target.files?.[0];

            setFile(
              chosen
                ? { name: chosen.name, size: chosen.size, pdf: chosen.type === 'application/pdf' }
                : null,
            );
          }}
        />
        {file ? (
          <button
            type="button"
            aria-label="Remove file"
            className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-ink"
            onClick={() => {
              if (input.current) {
                input.current.value = '';
              }

              setFile(null);
            }}
          >
            <X aria-hidden="true" size={16} />
          </button>
        ) : null}
      </div>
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
