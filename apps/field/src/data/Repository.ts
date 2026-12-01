import type { Database } from './Database';

export abstract class Repository {
  constructor(protected readonly db: Database) {}

  protected static json<T>(value: string | null | undefined, fallback: T): T {
    if (!value) {
      return fallback;
    }

    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
}
