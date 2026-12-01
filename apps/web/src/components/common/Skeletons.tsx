import { cn } from '@agrobays/ui/web';

export function Block({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton', className)} />;
}

export function PageHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Block className="h-4 w-64" />
      <Block className="h-9 w-80" />
    </div>
  );
}

export function PanelSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('card flex flex-col gap-4 p-7', className)}>
      <Block className="h-5 w-48" />
      <Block className="h-12" />
      <Block className="h-12" />
      <Block className="h-12" />
    </div>
  );
}
