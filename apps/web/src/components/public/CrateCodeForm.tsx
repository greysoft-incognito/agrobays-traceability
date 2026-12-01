import { buttonClasses } from '@agrobays/ui/web';
import { ScanLine } from 'lucide-react';

export function CrateCodeForm({ defaultValue = '' }: { defaultValue?: string }) {
  return (
    <form action="/c/lookup" className="flex flex-col gap-3">
      <label htmlFor="code" className="text-[13px] font-semibold text-ink-soft">
        Crate code
      </label>
      <input
        id="code"
        name="code"
        required
        defaultValue={defaultValue}
        placeholder="AB-2291"
        autoCapitalize="characters"
        className="h-14 rounded-2xl border-0 bg-subtle px-4 font-mono text-lg font-semibold tracking-wide text-ink uppercase outline-none placeholder:text-label focus:bg-surface focus:shadow-[0_0_0_3px_rgba(196,235,107,.6)]"
      />
      <button type="submit" className={buttonClasses('primary', 'h-14 text-base')}>
        <ScanLine aria-hidden="true" size={19} className="text-lime" />
        Trace this crate
      </button>
    </form>
  );
}
