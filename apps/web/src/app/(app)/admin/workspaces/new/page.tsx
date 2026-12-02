import { Card } from '@agrobays/ui/web';
import { ArrowLeft, MailPlus, Sprout } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { NewWorkspaceForm } from '@/components/admin/NewWorkspaceForm';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'New workspace' };

export default function NewWorkspacePage() {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[720px]" />
        </>
      }
    >
      <NewWorkspace />
    </Suspense>
  );
}

async function NewWorkspace() {
  if (!AccessPolicy.for(await currentUser()).canManageWorkspaces) {
    notFound();
  }

  const client = await api();
  const [templates, profiles] = await Promise.all([
    guard(client.workspaces.commodityTemplates()),
    guard(client.profiles.list({ per_page: 50 })),
  ]);

  return (
    <>
      <header className="flex flex-col gap-3">
        <Link
          href={routes.workspaces()}
          className="flex w-fit items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Workspaces
        </Link>
        <h1 className="m-0 text-[34px] leading-tight font-extrabold tracking-[-0.02em]">
          New workspace
        </h1>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-5 sm:p-8">
          <NewWorkspaceForm templates={templates.data} profiles={profiles.data} />
        </Card>

        <Card tone="forest" as="aside" className="flex flex-col gap-5 p-6 lg:sticky lg:top-6">
          <h2 className="m-0 text-base font-extrabold">What happens next</h2>
          <div className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime text-forest">
              <Sprout aria-hidden="true" size={18} />
            </span>
            <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
              The workspace starts with the commodity, its field form entries and every key the
              chosen profiles read, so the field app is ready on first sync.
            </p>
          </div>
          <div className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[.08] text-lime">
              <MailPlus aria-hidden="true" size={18} />
            </span>
            <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
              The first admin joins as client admin and invites operators, producers and buyers from
              Access and workspace.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
