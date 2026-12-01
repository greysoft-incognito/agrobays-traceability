import { DataBus } from './DataBus';
import { Repository } from './Repository';

export type CodeRange = { prefix: string; first: number; last: number; width: number };

/**
 * Hands out batch and crate codes from ranges the server reserved for this phone,
 * so codes printed offline never clash with another device.
 */
export class CodeAllocator extends Repository {
  async reserve(ranges: CodeRange[]): Promise<void> {
    await this.db.transaction(async () => {
      for (const range of ranges) {
        await this.db.run(
          `INSERT INTO code_ranges (prefix, next, last, width) VALUES (?, ?, ?, ?)
           ON CONFLICT(prefix) DO UPDATE SET next = MAX(code_ranges.next, excluded.next), last = excluded.last, width = excluded.width`,
          [range.prefix, range.first, range.last, range.width],
        );
      }
    });
    DataBus.emit('codes');
  }

  async next(prefix: string): Promise<string> {
    const [code] = await this.take(prefix, 1);

    return code;
  }

  async peek(prefix: string, count = 1): Promise<string[]> {
    const range = await this.range(prefix);

    return Array.from({ length: count }, (_, i) =>
      CodeAllocator.format(prefix, range.next + i, range.width),
    );
  }

  async take(prefix: string, count: number): Promise<string[]> {
    const range = await this.range(prefix);

    if (range.next + count - 1 > range.last) {
      throw new CodeRangeExhausted(prefix, range.last - range.next + 1);
    }

    await this.db.run('UPDATE code_ranges SET next = ? WHERE prefix = ?', [
      range.next + count,
      prefix,
    ]);
    DataBus.emit('codes');

    return Array.from({ length: count }, (_, i) =>
      CodeAllocator.format(prefix, range.next + i, range.width),
    );
  }

  async remaining(prefix: string): Promise<number> {
    const range = await this.db.first<{ next: number; last: number }>(
      'SELECT next, last FROM code_ranges WHERE prefix = ?',
      [prefix],
    );

    return range ? Math.max(0, range.last - range.next + 1) : 0;
  }

  private async range(prefix: string) {
    const range = await this.db.first<{ next: number; last: number; width: number }>(
      'SELECT next, last, width FROM code_ranges WHERE prefix = ?',
      [prefix],
    );

    if (!range) {
      throw new CodeRangeExhausted(prefix, 0);
    }

    return range;
  }

  static format(prefix: string, value: number, width: number): string {
    return `${prefix}-${String(value).padStart(width, '0')}`;
  }
}

export class CodeRangeExhausted extends Error {
  constructor(
    readonly prefix: string,
    readonly left: number,
  ) {
    super(`No ${prefix} codes left on this phone (${left} remaining). Connect to reserve more.`);
  }
}
