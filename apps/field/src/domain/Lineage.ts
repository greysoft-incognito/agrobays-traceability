import type { Batch, BatchRepository } from '@/data/BatchRepository';
import type { Origin, OriginRepository } from '@/data/OriginRepository';

export type LineageStep = { batch: Batch; depth: number };

export type LineageResult = { steps: LineageStep[]; origins: Origin[]; complete: boolean };

/** Walks a batch back through its parents to the farms it came from, using only local data. */
export class Lineage {
  static readonly maxDepth = 12;
  static readonly maxNodes = 60;

  constructor(
    private readonly batches: BatchRepository,
    private readonly origins: OriginRepository,
  ) {}

  async backward(code: string): Promise<LineageResult | null> {
    const start = await this.batches.find(code);

    if (!start) {
      return null;
    }

    const steps: LineageStep[] = [];
    const originIds = new Set<string>();
    const seen = new Set<string>();
    let frontier: LineageStep[] = [{ batch: start, depth: 0 }];
    let complete = true;

    while (frontier.length > 0) {
      const next: LineageStep[] = [];

      for (const step of frontier) {
        if (seen.has(step.batch.code)) {
          continue;
        }

        seen.add(step.batch.code);
        steps.push(step);

        if (step.batch.origin_id && step.batch.parents.length === 0) {
          originIds.add(step.batch.origin_id);
        }

        if (step.depth >= Lineage.maxDepth || steps.length >= Lineage.maxNodes) {
          complete = false;
          continue;
        }

        for (const parentCode of step.batch.parents) {
          const parent = await this.batches.find(parentCode);

          if (parent) {
            next.push({ batch: parent, depth: step.depth + 1 });
          } else {
            complete = false;

            if (step.batch.origin_id) {
              originIds.add(step.batch.origin_id);
            }
          }
        }
      }

      frontier = next;
    }

    const origins: Origin[] = [];

    for (const id of originIds) {
      const origin = await this.origins.find(id);

      if (origin) {
        origins.push(origin);
      }
    }

    return { steps, origins, complete };
  }
}
