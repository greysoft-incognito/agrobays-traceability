import type { LotValidation, PaginationMeta } from '@agrobays/api-client';
import { Card, Chip } from '@agrobays/ui/web';
import Link from 'next/link';
import { Pagination } from '@/components/common/Pagination';
import { routes } from '@/lib/routes';

export function LotTable({
  lots,
  meta,
  pageHref,
}: {
  lots: LotValidation[];
  meta: PaginationMeta;
  pageHref: (page: number) => string;
}) {
  return (
    <Card aria-labelledby="lots-h" className="flex flex-col gap-3 p-7">
      <h2 id="lots-h" className="m-0 mb-1 text-lg font-bold">
        This week by graded lot
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-separate border-spacing-y-2 text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold text-muted">
              <th scope="col" className="px-4 pb-1 font-semibold">Graded lot</th>
              <th scope="col" className="px-4 pb-1 font-semibold">Farm</th>
              <th scope="col" className="px-4 pb-1 font-semibold">Crates</th>
              <th scope="col" className="px-4 pb-1 font-semibold">Result</th>
              <th scope="col" className="px-4 pb-1 font-semibold">Open gaps</th>
            </tr>
          </thead>
          <tbody>
            {lots.map((lot) => (
              <tr key={lot.lot_code} className="bg-subtle">
                <td className="rounded-l-[14px] p-4 font-mono font-semibold whitespace-nowrap">
                  <Link href={routes.genealogy(lot.lot_code)} className="hover:text-forest-soft">
                    {lot.lot_code}
                  </Link>
                </td>
                <td className="p-4">{lot.farm}</td>
                <td className="p-4">{lot.crates}</td>
                <td className="p-4">
                  <Chip tone={lot.status === 'met' ? 'success' : 'danger'}>
                    {lot.status === 'met' ? 'Met' : `${lot.gap_count} gaps`}
                  </Chip>
                </td>
                <td className={lot.gaps_summary ? 'rounded-r-[14px] p-4' : 'rounded-r-[14px] p-4 text-muted'}>
                  {lot.gaps_summary ?? 'None'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={meta} href={pageHref} noun="lots" />
    </Card>
  );
}
