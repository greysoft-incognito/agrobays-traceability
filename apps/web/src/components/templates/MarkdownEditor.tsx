'use client';

import { cn } from '@agrobays/ui/web';
import { Bold, Heading2, Italic, Link2, List, ListOrdered } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { renderMarkdown } from '@/lib/markdown';

type Format = { icon: LucideIcon; title: string; wrap?: [string, string]; line?: string };

const formats: Format[] = [
  { icon: Heading2, title: 'Heading', line: '## ' },
  { icon: Bold, title: 'Bold', wrap: ['**', '**'] },
  { icon: Italic, title: 'Italic', wrap: ['_', '_'] },
  { icon: List, title: 'List', line: '- ' },
  { icon: ListOrdered, title: 'Numbered list', line: '1. ' },
  { icon: Link2, title: 'Button or link', wrap: ['[', '](:app_url)'] },
];

/** A Markdown field with a formatting bar and a preview drawn the way the email shows it. */
export function MarkdownEditor({
  id,
  name,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const area = useRef<HTMLTextAreaElement>(null);
  const html = useMemo(() => (mode === 'preview' ? renderMarkdown(value) : ''), [mode, value]);

  const apply = (format: Format) => {
    const field = area.current;

    if (!field) {
      return;
    }

    const { selectionStart: start, selectionEnd: end } = field;
    const lineStart = value.lastIndexOf('\n', start - 1) + 1;
    const next = format.wrap
      ? `${value.slice(0, start)}${format.wrap[0]}${value.slice(start, end)}${format.wrap[1]}${value.slice(end)}`
      : `${value.slice(0, lineStart)}${value
          .slice(lineStart, end)
          .split('\n')
          .map((line) => format.line + line)
          .join('\n')}${value.slice(end)}`;
    const caret = format.wrap ? end + format.wrap[0].length : end + (next.length - value.length);

    onChange(next);
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(caret, caret);
    });
  };

  const tab = (which: 'write' | 'preview') =>
    cn(
      'h-8 rounded-lg px-3 text-[13px] font-semibold transition-colors',
      mode === which ? 'bg-forest text-white' : 'text-muted hover:text-ink',
    );

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl bg-surface transition-shadow focus-within:shadow-[0_0_0_3px_rgba(196,235,107,.6)]',
        invalid && 'shadow-[0_0_0_2px_rgba(161,42,32,.25)]',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 bg-line-soft px-2 py-1.5">
        <div role="tablist" aria-label="Editor" className="flex gap-1">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'write'}
            onClick={() => setMode('write')}
            className={tab('write')}
          >
            Write
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'preview'}
            onClick={() => setMode('preview')}
            className={tab('preview')}
          >
            Preview
          </button>
        </div>
        {mode === 'write' ? (
          <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-0.5">
            {formats.map(({ icon: Icon, title, ...format }) => (
              <button
                key={title}
                type="button"
                title={title}
                aria-label={title}
                onClick={() => apply({ icon: Icon, title, ...format })}
                className="flex size-8 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface"
              >
                <Icon aria-hidden="true" size={16} />
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {mode === 'write' ? (
        <textarea
          ref={area}
          id={id}
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={12}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className="min-h-64 resize-y border-0 bg-transparent px-4 py-3 font-mono text-[13px] leading-6 text-ink outline-none"
        />
      ) : (
        <>
          <input type="hidden" name={name} value={value} />
          <div
            className="email-preview min-h-64 px-6 py-5"
            dangerouslySetInnerHTML={{ __html: html || '<p>Nothing written yet.</p>' }}
          />
        </>
      )}
    </div>
  );
}
