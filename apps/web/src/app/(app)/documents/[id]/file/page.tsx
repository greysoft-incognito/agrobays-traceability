import { Card } from '@agrobays/ui/web';
import { FileText, Info } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { PageHeaderSkeleton, PanelSkeleton } from '@/components/common/Skeletons';
import { FilingForm } from '@/components/filing/FilingForm';
import { SetupHeader } from '@/components/workspace/SetupHeader';
import { AccessPolicy } from '@/lib/access';
import { api, currentUser, guard } from '@/lib/api';
import { FilingPathways } from '@/lib/filing';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'File document' };

export default function FileDocumentPage({ params }: PageProps<'/documents/[id]/file'>) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeaderSkeleton />
          <PanelSkeleton className="min-h-[560px]" />
        </>
      }
    >
      <FileDocument params={params} />
    </Suspense>
  );
}

async function FileDocument({ params }: Pick<PageProps<'/documents/[id]/file'>, 'params'>) {
  if (!AccessPolicy.for(await currentUser()).canFileDocuments) {
    notFound();
  }

  const { id } = await params;
  const client = await api();
  const document = await guard(client.documents.find(id));
  const pathway = FilingPathways.forDocument(document);

  if (!pathway) {
    notFound();
  }

  const filings = await guard(client.submissions.list({ document_id: document.id, per_page: 1 }));
  const latest = filings.data[0];

  return (
    <>
      <SetupHeader
        back={routes.documents(document.id)}
        backLabel="Documents"
        title={`File with ${pathway.label}`}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-5 sm:p-7">
          <FilingForm documentId={document.id} authority={pathway.label} />
        </Card>

        <Card tone="forest" as="aside" className="flex flex-col gap-4 p-6">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-lime text-forest">
            <FileText aria-hidden="true" size={22} />
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-sm font-semibold text-lime">{document.number}</span>
            <h2 className="m-0 text-lg font-extrabold">{document.type_label}</h2>
            <span className="text-[13px] text-[#C9D6CE]">
              Batch {document.batch_code} · {document.profile_version.name} v
              {document.profile_version.version}
            </span>
          </div>
          <p className="m-0 text-[13px] leading-relaxed text-[#C9D6CE]">
            The statement carries the HS heading, the quantity and every plot as GeoJSON, with the
            document number as its reference. Producer names are not sent.
          </p>
          {latest ? (
            <p className="m-0 flex items-start gap-2 rounded-2xl bg-white/[.08] px-4 py-3 text-[13px] leading-snug">
              <Info aria-hidden="true" size={16} className="mt-px shrink-0 text-lime" />
              <span>
                Filed before.{' '}
                <Link href={routes.submissions()} className="font-bold text-lime underline">
                  See its filings
                </Link>
                . While a filing is queued, waiting or registered, it cannot be filed again.
              </span>
            </p>
          ) : null}
        </Card>
      </div>
    </>
  );
}
