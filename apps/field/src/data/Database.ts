import { openDatabaseAsync, type SQLiteBindValue, type SQLiteDatabase } from 'expo-sqlite';

import { migrations } from './migrations';

type Params = SQLiteBindValue[];

/** Single on-device SQLite connection with forward-only migrations. */
export class Database {
  private static pending: Promise<Database> | null = null;

  private constructor(private readonly db: SQLiteDatabase) {}

  static open(name = 'agrobays-field.db'): Promise<Database> {
    if (!Database.pending) {
      Database.pending = Database.connect(name).catch((error) => {
        Database.pending = null;
        throw error;
      });
    }

    return Database.pending;
  }

  private static async connect(name: string): Promise<Database> {
    const db = await openDatabaseAsync(name);
    const instance = new Database(db);

    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    await instance.migrate();

    return instance;
  }

  private async migrate(): Promise<void> {
    const row = await this.db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const current = row?.user_version ?? 0;

    for (let version = current; version < migrations.length; version++) {
      await this.db.withTransactionAsync(async () => {
        await this.db.execAsync(migrations[version]);
        await this.db.execAsync(`PRAGMA user_version = ${version + 1}`);
      });
    }
  }

  run(sql: string, params: Params = []) {
    return this.db.runAsync(sql, params);
  }

  all<T>(sql: string, params: Params = []): Promise<T[]> {
    return this.db.getAllAsync<T>(sql, params);
  }

  first<T>(sql: string, params: Params = []): Promise<T | null> {
    return this.db.getFirstAsync<T>(sql, params);
  }

  transaction(task: () => Promise<void>): Promise<void> {
    return this.db.withTransactionAsync(task);
  }

  async reset(): Promise<void> {
    const tables = ['events', 'batches', 'origins', 'tasks', 'code_ranges', 'kv', 'attachments'];

    await this.transaction(async () => {
      for (const table of tables) {
        await this.db.runAsync(`DELETE FROM ${table}`);
      }
    });
  }
}
