import { Leaf } from 'lucide-react';

export function Logo({ subtitle = 'Traceability' }: { subtitle?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 items-center justify-center rounded-[10px] bg-lime text-forest">
        <Leaf aria-hidden="true" size={20} strokeWidth={2} />
      </span>
      <div className="flex flex-col leading-tight">
        <span className="text-base font-extrabold text-white">Agrobays</span>
        <span className="text-xs text-sage-dim">{subtitle}</span>
      </div>
    </div>
  );
}
