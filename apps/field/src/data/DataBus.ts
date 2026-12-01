type Topic = 'events' | 'batches' | 'origins' | 'tasks' | 'reference' | 'codes';
type Listener = (topic: Topic) => void;

/** Tells mounted queries which tables changed so they can reload. */
class DataBusImpl {
  private listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);

    return () => this.listeners.delete(listener);
  }

  emit(...topics: Topic[]): void {
    for (const topic of topics) {
      this.listeners.forEach((listener) => listener(topic));
    }
  }
}

export const DataBus = new DataBusImpl();

export type { Topic };
