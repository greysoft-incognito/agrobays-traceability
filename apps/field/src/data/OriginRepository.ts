import type { FactValue } from '@/domain/Dictionary';
import type { GeoPoint } from '@/domain/events';
import { DataBus } from './DataBus';
import { Repository } from './Repository';

export type Origin = {
  id: string;
  code: string;
  name: string;
  actor_name: string | null;
  kind: 'point' | 'polygon' | 'facility';
  geometry: GeoPoint[];
  accuracy_m: number | null;
  area_ha: number | null;
  facts: Record<string, FactValue>;
};

type OriginRow = Omit<Origin, 'geometry' | 'facts'> & { geometry: string; facts: string };

export class OriginRepository extends Repository {
  async upsert(origin: Origin): Promise<void> {
    await this.db.run(
      `INSERT INTO origins (id, code, name, actor_name, kind, geometry, accuracy_m, area_ha, facts)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET code = excluded.code, name = excluded.name, actor_name = excluded.actor_name,
         kind = excluded.kind, geometry = excluded.geometry, accuracy_m = excluded.accuracy_m,
         area_ha = excluded.area_ha, facts = excluded.facts`,
      [
        origin.id,
        origin.code,
        origin.name,
        origin.actor_name,
        origin.kind,
        JSON.stringify(origin.geometry),
        origin.accuracy_m,
        origin.area_ha,
        JSON.stringify(origin.facts),
      ],
    );
    DataBus.emit('origins');
  }

  async find(id: string): Promise<Origin | null> {
    const row = await this.db.first<OriginRow>('SELECT * FROM origins WHERE id = ?', [id]);

    return row ? OriginRepository.hydrate(row) : null;
  }

  async list(limit = 100): Promise<Origin[]> {
    const rows = await this.db.all<OriginRow>('SELECT * FROM origins ORDER BY name ASC LIMIT ?', [
      limit,
    ]);

    return rows.map(OriginRepository.hydrate);
  }

  private static hydrate(row: OriginRow): Origin {
    return {
      ...row,
      geometry: Repository.json<GeoPoint[]>(row.geometry, []),
      facts: Repository.json<Record<string, FactValue>>(row.facts, {}),
    };
  }
}
