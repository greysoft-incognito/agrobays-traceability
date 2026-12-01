import { Leaf } from 'lucide-react';
import type { ReactNode } from 'react';

/** Frame for pages anyone can open without signing in. */
export function PublicShell({ hero, children, footer }: { hero: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="relative overflow-hidden bg-forest px-5 pt-5 pb-[84px] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 size-[380px] rounded-full bg-[radial-gradient(circle,rgba(196,235,107,.16),transparent_65%)]"
        />
        <div className="relative mx-auto flex w-full max-w-[560px] flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 text-sm font-bold">
              <span className="flex size-8 items-center justify-center rounded-[10px] bg-lime text-forest">
                <Leaf aria-hidden="true" size={17} />
              </span>
              Agrobays Trace
            </span>
            <span className="inline-flex h-7 items-center rounded-full bg-white/[.08] px-3 text-xs font-semibold text-sage">
              Public view
            </span>
          </div>
          {hero}
        </div>
      </header>
      <main className="relative mx-auto -mt-14 flex w-full max-w-[560px] flex-1 flex-col gap-3 px-4 pb-6">
        {children}
      </main>
      {footer ? (
        <footer className="sticky bottom-0 mx-auto w-full max-w-[560px] rounded-t-[26px] bg-surface px-4 pt-3.5 pb-6 shadow-[0_-12px_32px_-16px_rgba(15,42,31,.18)]">
          {footer}
        </footer>
      ) : null}
    </div>
  );
}
