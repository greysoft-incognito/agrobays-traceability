import { useState } from 'react';

/** State that falls back to `fallback` until set, and resets whenever `key` changes. */
export function useKeyedState<T>(fallback: T, key: unknown): [T, (value: T) => void] {
  const [state, setState] = useState<{ key: unknown; value: T } | null>(null);
  const value = state && Object.is(state.key, key) ? state.value : fallback;

  return [value, (next: T) => setState({ key, value: next })];
}
