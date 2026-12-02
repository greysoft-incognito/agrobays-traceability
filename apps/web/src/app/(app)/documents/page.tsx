import { Card, PageHeader, buttonClasses, cn } from '@agrobays/ui/web';
import { Download, FileText } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Block, PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { Certificate } from '@/components/documents/Certificate';
import { CopyLinkButton } from '@/components/documents/CopyLinkButton';
import { formatLabel } from '@/components/documents/labels';
import { FilingPanel } from '@/components/filing/FilingPanel';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { config } from '@/lib/config';
import { FilingPathways } from '@/lib/filing';
import { dayDate } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Documents' };

export default function DocumentsPage({ searchParams }: PageProps<'/documents'>) {
  return (
    <Suspense fallback={<DocumentsSkeleton />}>
      <Documents searchParams={searchParams} />
    </Suspense>
  );
}

async function Documents({ searchParams }: Pick<PageProps<'/documents'>, 'searchParams'>) {
  const query = await searchParams;
  const client = await api();
  const list = await guard(client.documents.list({ per_page: 20 }));
  const selectedId = String(query.doc ?? list.data[0]?.id ?? '');
  const document = selectedId ? await guard(client.documents.find(selectedId)) : null;
  const canFile = AccessPolicy.for(await currentUser()).canFileDocuments;
  const pathway = document ? FilingPathways.forDocument(document) : null;
  const latestFiling =
    pathway && canFile
      ? ((await guard(client.submissions.list({ document_id: selectedId, per_page: 1 }))).data[0] ??
        null)
      : null;
  const verifyUrl = document ? new URL(document.verify_path, config.appUrl).toString() : '';
  const download = (format: string) => `/documents/${encodeURIComponent(selectedId)}/download?format=${format}`;

  return (
    <>
      <PageHeader
        eyebrow="Document generation · generate-only"
        title="Documents"
        actions={
          document ? (
            <>
              {Object.keys(document.downloads).map((format) => (
                <a key={format} href={download(format)} className={buttonClasses(format === 'pdf' ? 'primary' : 'surface')}>
                  <Download aria-hidden="true" size={18} className={format === 'pdf' ? 'text-lime' : undefined} />
                  {formatLabel(format)}
                </a>
              ))}
              <CopyLinkButton url={verifyUrl} />
            </>
          ) : null
        }
      />

      <div className="flex flex-wrap items-start gap-5">
        <Card aria-labelledby="list-h" className="flex flex-[1_1_280px] flex-col gap-1.5 p-5">
          <h2 id="list-h" className="m-0 mx-2 mt-1 mb-2.5 text-base font-bold">
            Generated this week
          </h2>
          {list.data.map((item) => {
            const on = item.id === selectedId;

            return (
              <Link
                key={item.id}
                href={routes.documents(item.id)}
                aria-current={on ? 'true' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-[14px] p-3 no-underline transition-colors',
                  on ? 'bg-forest text-white' : 'hover:bg-canvas',
                )}
              >
                <span
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl',
                    on ? 'bg-lime text-forest' : 'bg-canvas text-forest-soft',
                  )}
                >
                  <FileText aria-hidden="true" size={18} />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-mono text-sm font-semibold">{item.batch_code}</span>
                  <span className={cn('text-xs', on ? 'text-sage' : 'text-muted')}>
                    {item.type_label} · {dayDate(item.issued_at)}
                  </span>
                </div>
              </Link>
            );
          })}
          {list.data.length === 0 ? (
            <p className="m-0 px-2 py-4 text-sm text-muted">
              No documents yet. Generate one from a batch that meets its profile.
            </p>
          ) : null}
          {pathway && document ? (
            canFile ? (
              <FilingPanel
                documentId={document.id}
                authority={pathway.label}
                latest={latestFiling}
              />
            ) : null
          ) : (
            <p className="m-0 mt-2.5 rounded-[14px] bg-canvas p-3.5 text-[13px] leading-relaxed text-ink-soft">
              This profile has no submission pathway. The record itself is the output, so nothing is
              sent anywhere.
            </p>
          )}
        </Card>
        {document ? <Certificate document={document} verifyUrl={verifyUrl} /> : null}
      </div>
    </>
  );
}

function DocumentsSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="flex flex-wrap gap-5">
        <PanelSkeleton className="flex-[1_1_280px]" />
        <Block className="h-[640px] flex-[3_1_560px] rounded-card" />
      </div>
    </>
  );
}
