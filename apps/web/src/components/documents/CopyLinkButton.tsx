'use client';

import { buttonClasses } from '@agrobays/ui/web';
import { Check, Link2 } from 'lucide-react';
import { useState } from 'react';

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" onClick={copy} className={buttonClasses('surface')}>
      {copied ? <Check aria-hidden="true" size={18} className="text-success-ink" /> : <Link2 aria-hidden="true" size={18} />}
      <span aria-live="polite">{copied ? 'Link copied' : 'Copy verify link'}</span>
    </button>
  );
}
