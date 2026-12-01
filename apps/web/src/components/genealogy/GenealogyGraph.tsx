import type { Genealogy, GenealogyNode, Stage } from '@agrobays/api-client';
import { Card, cn } from '@agrobays/ui/web';
import {
  ArrowRight,
  Combine,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { Fragment } from 'react';
import { SectionHeading } from '@/components/common/SectionHeading';
import { routes } from '@/lib/routes';

const stageIcons: Partial<Record<Stage, LucideIcon>> = {
  harvest: Sprout,
  aggregation: Combine,
  processing: ShieldCheck,
  distribution: Package,
  buyer: ShoppingBag,
};

function Node({ node, view }: { node: GenealogyNode; view: Genealogy['view'] }) {
  const placeholder = node.stage === 'buyer';
  const linkable = !placeholder && !node.group_count && !node.selected;

  const body = (
    <>
      <b className={cn('font-mono text-[13px]', node.selected ? 'text-forest' : node.on_path ? 'text-lime' : 'text-ink')}>
        {node.code}
      </b>
      <span>{node.title}</span>
      {node.lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </>
  );

  const className = cn(
    'flex flex-col gap-[3px] rounded-[14px] px-3.5 py-3 text-xs',
    placeholder && 'border-2 border-dashed border-[#C9D3C6] text-muted',
    !placeholder && node.selected && 'bg-lime text-[#24401A] shadow-[0_0_0_4px_rgba(196,235,107,.35),0_8px_20px_-8px_rgba(15,42,31,.3)]',
    !placeholder && !node.selected && node.on_path && 'bg-forest text-sage shadow-node',
    !placeholder && !node.selected && !node.on_path && 'bg-surface text-muted opacity-60 shadow-node',
    linkable && 'transition-opacity hover:opacity-100',
  );

  return linkable ? (
    <Link href={routes.genealogy(node.code, view === 'buyer' ? 'buyer' : undefined)} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className} aria-current={node.selected ? 'true' : undefined}>
      {body}
    </div>
  );
}

export function GenealogyGraph({ genealogy }: { genealogy: Genealogy }) {
  return (
    <Card aria-labelledby="graph-h" className="flex flex-col gap-4 p-6">
      <SectionHeading
        id="graph-h"
        aside={
          <ul className="m-0 flex list-none flex-wrap gap-4 p-0 text-[13px] text-muted">
            <li className="flex items-center gap-2">
              <span className="size-3.5 rounded bg-forest" />
              On this path
            </li>
            <li className="flex items-center gap-2">
              <span className="size-3.5 rounded bg-lime" />
              Selected
            </li>
            <li className="flex items-center gap-2">
              <span className="size-3.5 rounded bg-surface shadow-[0_1px_3px_rgba(15,42,31,.2)]" />
              Same lot, other path
            </li>
          </ul>
        }
      >
        Where it came from
      </SectionHeading>

      <div className="dot-grid overflow-x-auto rounded-2xl p-5">
        <div className="flex min-w-[900px] items-start">
          {genealogy.stages.map((column, index) => {
            const Icon = stageIcons[column.stage as Stage] ?? Package;

            return (
              <Fragment key={column.stage}>
                {index > 0 ? (
                  <div aria-hidden="true" className="flex w-7 shrink-0 justify-center pt-7 text-label">
                    <ArrowRight size={18} />
                  </div>
                ) : null}
                <section aria-label={column.label} className="flex min-w-[156px] flex-1 flex-col gap-3">
                  <span className="flex items-center gap-1.5 text-xs font-bold tracking-[.02em] text-ink-soft">
                    <Icon aria-hidden="true" size={14} />
                    {column.label}
                  </span>
                  {column.nodes.map((node) => (
                    <Node key={node.code} node={node} view={genealogy.view} />
                  ))}
                </section>
              </Fragment>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
