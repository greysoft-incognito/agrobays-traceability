import type { AttentionItem } from '@agrobays/api-client';
import type { Tone } from '@agrobays/ui/tokens';
import { Card, Chip, IconBubble } from '@agrobays/ui/web';
import { ChevronRight, Scale, ShieldAlert, WifiOff, Crosshair, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { SectionHeading } from '@/components/common/SectionHeading';
import { routes } from '@/lib/routes';

const looks: Record<AttentionItem['kind'], { icon: LucideIcon; tone: Tone }> = {
  unverified_actor: { icon: ShieldAlert, tone: 'danger' },
  quantity_breach: { icon: Scale, tone: 'warning' },
  device_offline: { icon: WifiOff, tone: 'info' },
  precision_gap: { icon: Crosshair, tone: 'warning' },
};

export function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <Card aria-labelledby="attn-h" className="flex flex-[1_1_420px] flex-col gap-1 p-7">
      <div className="mb-2">
        <SectionHeading
          id="attn-h"
          aside={<Chip tone={items.length ? 'danger' : 'success'}>{items.length ? `${items.length} open` : 'All clear'}</Chip>}
        >
          Needs attention
        </SectionHeading>
      </div>
      {items.length === 0 ? (
        <p className="m-0 py-6 text-sm text-muted">Nothing needs you right now.</p>
      ) : null}
      {items.map((item) => {
        const { icon: Icon, tone } = looks[item.kind];

        return (
          <Link
            key={item.id}
            href={routes.attention(item)}
            className="-mx-3 flex items-center gap-3.5 rounded-[14px] p-3 no-underline transition-colors hover:bg-canvas"
          >
            <IconBubble tone={tone}>
              <Icon size={18} />
            </IconBubble>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[15px] font-bold">{item.title}</span>
              <span className="text-[13px] text-muted">{item.detail}</span>
            </div>
            <ChevronRight aria-hidden="true" size={18} className="shrink-0 text-muted" />
          </Link>
        );
      })}
    </Card>
  );
}
