import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useSessionStore } from '@/auth/sessionStore';
import { DataBus, type Topic } from '@/data/DataBus';
import { FieldApp } from './FieldApp';

const FieldAppContext = createContext<FieldApp | null>(null);

export function FieldAppProvider({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback: ReactNode;
}) {
  const [app, setApp] = useState<FieldApp | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const status = useSessionStore((state) => state.status);

  useEffect(() => {
    FieldApp.create().then(setApp, setError);
  }, []);

  useEffect(() => {
    if (!app || status !== 'signedIn') {
      return;
    }

    void app.reloadReference();
    void app.sync.start();

    return () => app.sync.stop();
  }, [app, status]);

  if (error) {
    throw error;
  }

  if (!app) {
    return fallback;
  }

  return <FieldAppContext.Provider value={app}>{children}</FieldAppContext.Provider>;
}

export function useFieldApp(): FieldApp {
  const app = useContext(FieldAppContext);

  if (!app) {
    throw new Error('useFieldApp must be used inside FieldAppProvider');
  }

  return app;
}

/** Runs a local query and re-runs it whenever one of its tables changes. */
export function useLocalQuery<T>(
  query: (app: FieldApp) => Promise<T>,
  topics: Topic[],
  deps: unknown[] = [],
): { data: T | undefined; reload: () => void } {
  const app = useFieldApp();
  const [data, setData] = useState<T>();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    query(app).then((result) => {
      if (!cancelled) {
        setData(result);
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app, tick, ...deps]);

  useEffect(() => {
    return DataBus.subscribe((topic) => {
      if (topics.includes(topic)) {
        setTick((value) => value + 1);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics.join(',')]);

  return { data, reload: () => setTick((value) => value + 1) };
}
