import { FileText } from 'lucide-react';
import { api, guard } from '@/lib/api';
import { routes } from '@/lib/routes';

/** Photos and documents captured with the event, so reviewers can check values against them. */
export async function EventEvidence({ eventId }: { eventId: string }) {
  const attachments = await guard((await api()).attachments.forEvent(eventId, { per_page: 12 }));

  if (!attachments.data.length) {
    return null;
  }

  return (
    <section aria-labelledby="evidence-h" className="flex flex-col gap-3">
      <h3 id="evidence-h" className="m-0 text-lg font-bold">
        Captured with it
      </h3>
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
        {attachments.data.map((attachment) => (
          <li key={attachment.id}>
            <a
              href={routes.attachment(attachment.id)}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col gap-2 rounded-2xl bg-subtle p-2 transition-colors hover:bg-line-soft"
            >
              {attachment.mime.startsWith('image/') ? (
                // Served by our own route with the session; next/image cannot forward it.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={routes.attachment(attachment.id)}
                  alt={attachment.name ?? 'Evidence photo'}
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                />
              ) : (
                <span className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-surface text-forest">
                  <FileText aria-hidden="true" size={28} />
                </span>
              )}
              <span className="truncate px-1 text-xs font-semibold text-ink-soft">
                {attachment.name ?? 'Evidence'}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
