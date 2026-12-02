'use client';

import { buttonClasses, cn } from '@agrobays/ui/web';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

/** Copies `text` to the clipboard and confirms for a moment. */
export function CopyButton({
  text,
  label,
  compact = false,
}: {
  text: string;
  label: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  const Icon = copied ? Check : Copy;

  if (compact) {
    return (
      <button
        type="button"
        onClick={copy}
        aria-label={label}
        title={label}
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors',
          copied ? 'bg-lime text-forest' : 'text-muted hover:bg-subtle hover:text-ink',
        )}
      >
        <Icon aria-hidden="true" size={16} />
      </button>
    );
  }

  return (
    <button type="button" onClick={copy} className={buttonClasses('soft', 'h-11')}>
      <Icon aria-hidden="true" size={16} />
      {copied ? 'Copied' : label}
    </button>
  );
}
