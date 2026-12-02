import { DataBus } from './DataBus';
import { Repository } from './Repository';

export type TaskKind =
  | 'collect'
  | 'production'
  | 'storage'
  | 'receive'
  | 'grade'
  | 'pack'
  | 'dispatch'
  | 'deliver'
  | 'origin';

export type Task = {
  id: string;
  kind: TaskKind;
  title: string;
  subtitle: string | null;
  batch_code: string | null;
  due_label: string | null;
  position: number;
  done: number;
};

export class TaskRepository extends Repository {
  async replaceAll(tasks: Task[]): Promise<void> {
    await this.db.transaction(async () => {
      await this.db.run('DELETE FROM tasks');

      for (const task of tasks) {
        await this.db.run(
          'INSERT INTO tasks (id, kind, title, subtitle, batch_code, due_label, position, done) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [
            task.id,
            task.kind,
            task.title,
            task.subtitle,
            task.batch_code,
            task.due_label,
            task.position,
            task.done,
          ],
        );
      }
    });
    DataBus.emit('tasks');
  }

  async open(limit = 20): Promise<Task[]> {
    return this.db.all<Task>('SELECT * FROM tasks WHERE done = 0 ORDER BY position ASC LIMIT ?', [
      limit,
    ]);
  }

  async completeFor(kind: TaskKind, batchCode: string): Promise<void> {
    await this.db.run('UPDATE tasks SET done = 1 WHERE kind = ? AND batch_code = ?', [
      kind,
      batchCode,
    ]);
    DataBus.emit('tasks');
  }
}
