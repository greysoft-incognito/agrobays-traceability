import type { CustodyModel, Stage } from '@/domain/events';
import { DataBus } from './DataBus';
import { Repository } from './Repository';

export type BatchKind = 'harvest' | 'lot' | 'graded' | 'crate';

export type Batch = {
  code: string;
  kind: BatchKind;
  commodity: string;
  quantity: number;
  unit: string;
  stage: Stage;
  status: 'open' | 'consumed' | 'dispatched';
  origin_id: string | null;
  custody: CustodyModel | null;
  grade: string | null;
  parents: string[];
  meta: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

type BatchRow = Omit<Batch, 'parents' | 'meta'> & { parents: string; meta: string };

/** Local projection of batches this phone knows about. */
export class BatchRepository extends Repository {
  async upsert(batch: Batch): Promise<void> {
    await this.db.run(
      `INSERT INTO batches (code, kind, commodity, quantity, unit, stage, status, origin_id, custody, grade, parents, meta, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(code) DO UPDATE SET kind = excluded.kind, commodity = excluded.commodity, quantity = excluded.quantity,
         unit = excluded.unit, stage = excluded.stage, status = excluded.status, origin_id = excluded.origin_id,
         custody = excluded.custody, grade = excluded.grade, parents = excluded.parents, meta = excluded.meta,
         updated_at = excluded.updated_at`,
      [
        batch.code,
        batch.kind,
        batch.commodity,
        batch.quantity,
        batch.unit,
        batch.stage,
        batch.status,
        batch.origin_id,
        batch.custody,
        batch.grade,
        JSON.stringify(batch.parents),
        JSON.stringify(batch.meta),
        batch.created_at,
        batch.updated_at,
      ],
    );
    DataBus.emit('batches');
  }

  async find(code: string): Promise<Batch | null> {
    const row = await this.db.first<BatchRow>('SELECT * FROM batches WHERE code = ?', [code]);

    return row ? BatchRepository.hydrate(row) : null;
  }

  async open(kind: BatchKind, limit = 50): Promise<Batch[]> {
    const rows = await this.db.all<BatchRow>(
      `SELECT * FROM batches WHERE kind = ? AND status = 'open' ORDER BY updated_at DESC LIMIT ?`,
      [kind, limit],
    );

    return rows.map(BatchRepository.hydrate);
  }

  async setStatus(codes: string[], status: Batch['status'], at: string): Promise<void> {
    for (const code of codes) {
      await this.db.run('UPDATE batches SET status = ?, updated_at = ? WHERE code = ?', [
        status,
        at,
        code,
      ]);
    }
    DataBus.emit('batches');
  }

  async totalOpenQuantity(kind: BatchKind): Promise<number> {
    const row = await this.db.first<{ total: number | null }>(
      `SELECT SUM(quantity) AS total FROM batches WHERE kind = ? AND status = 'open'`,
      [kind],
    );

    return row?.total ?? 0;
  }

  async children(code: string, limit = 500): Promise<Batch[]> {
    const rows = await this.db.all<BatchRow>(
      `SELECT * FROM batches WHERE parents LIKE ? ORDER BY code ASC LIMIT ?`,
      [`%"${code}"%`, limit],
    );

    return rows.map(BatchRepository.hydrate);
  }

  private static hydrate(row: BatchRow): Batch {
    return {
      ...row,
      parents: Repository.json<string[]>(row.parents, []),
      meta: Repository.json<Record<string, unknown>>(row.meta, {}),
    };
  }
}
