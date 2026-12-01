import type { TraceDocument } from '@agrobays/api-client';
import { cn } from '@agrobays/ui/web';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import QRCode from 'qrcode';
import { Fragment } from 'react';
import { dayDateTime, longDate } from '@/lib/format';

function shortHash(hash: string): string {
  return hash.length > 10 ? `${hash.slice(0, 4)}…${hash.slice(-4)}` : hash;
}

/** On-screen rendering of a generated certificate, mirroring the PDF layout. */
export async function Certificate({ document, verifyUrl }: { document: TraceDocument; verifyUrl: string }) {
  const qr = await QRCode.toString(verifyUrl, {
    type: 'svg',
    margin: 0,
    color: { dark: '#10201A', light: '#00000000' },
  });

  return (
    <article
      aria-labelledby="cert-h"
      className="min-w-0 flex-[3_1_560px] overflow-hidden rounded-card bg-surface shadow-raised"
    >
      <div className="flex flex-wrap items-center justify-between gap-5 bg-forest px-10 py-8 text-white">
        <div className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-full bg-lime text-forest">
            <ShieldCheck aria-hidden="true" size={28} />
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold tracking-[.1em] text-sage">AGROBAYS TRACEABILITY</span>
            <h2 id="cert-h" className="m-0 text-[26px] font-extrabold tracking-[-0.01em]">
              Domestic Movement Certificate
            </h2>
          </div>
        </div>
        <div className="ml-auto flex flex-col gap-1 text-right">
          <span className="font-mono text-[15px] text-lime">{document.number}</span>
          <span className="text-[13px] text-sage">
            Issued {longDate(document.issued_at)}, {dayDateTime(document.issued_at).split(', ')[1]} WAT
          </span>
        </div>
      </div>

      <dl className="m-0 grid grid-cols-1 gap-x-8 gap-y-6 px-10 py-9 sm:grid-cols-2">
        {document.fields.map((field) => (
          <div key={field.label} className="flex flex-col gap-1">
            <dt className="text-xs font-semibold tracking-[.02em] text-muted uppercase">{field.label}</dt>
            <dd className={cn('m-0 text-[15px] font-semibold', field.mono && 'font-mono')}>{field.value}</dd>
          </div>
        ))}
      </dl>

      <ol
        aria-label="Lineage"
        className="mx-10 flex list-none flex-wrap items-center gap-2.5 rounded-2xl bg-canvas p-5 text-[13px] font-semibold"
      >
        {document.lineage.map((code, index) => {
          const last = index === document.lineage.length - 1;

          return (
            <Fragment key={code}>
              <li
                className={cn(
                  'rounded-lg px-2.5 py-1.5 font-mono',
                  last ? 'bg-lime text-forest' : 'bg-surface',
                )}
              >
                {code}
              </li>
              {last ? null : <ArrowRight aria-hidden="true" size={16} className="text-label" />}
            </Fragment>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-6 px-10 pt-7 pb-9">
        <div
          role="img"
          aria-label={`QR code linking to ${verifyUrl}`}
          className="size-[104px] shrink-0 rounded-[14px] bg-canvas p-3 [&_svg]:h-full [&_svg]:w-full"
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5 text-[13px] text-muted">
          <span className="text-[15px] font-bold text-ink">Verify this certificate</span>
          <span>
            Scan the code, or visit <span className="font-mono break-all text-ink">{verifyUrl}</span>
          </span>
          <span>
            Content hash <span className="font-mono">{shortHash(document.content_hash)}</span> · validation run{' '}
            <span className="font-mono">{document.validation_run_id.replace(/^vr_/, '')}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
