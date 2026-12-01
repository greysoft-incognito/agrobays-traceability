import { DataBus } from './DataBus';
import { Repository } from './Repository';

export class KeyValueStore extends Repository {
  async get<T>(key: string): Promise<T | null> {
    const row = await this.db.first<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key]);

    return row ? Repository.json<T | null>(row.value, null) : null;
  }

  async set(key: string, value: unknown): Promise<void> {
    await this.db.run(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      [key, JSON.stringify(value)],
    );
    DataBus.emit('reference');
  }
}
