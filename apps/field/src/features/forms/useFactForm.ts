import { useMemo, useState } from 'react';

import {
  Dictionary,
  type DictionaryKey,
  type FactError,
  type FactInput,
  type FactValue,
} from '@/domain/Dictionary';
import { useLocalQuery } from '@/FieldAppProvider';

export type FactForm = {
  keys: DictionaryKey[];
  inputs: Record<string, FactInput>;
  errors: Record<string, FactError>;
  set: (key: string, value: FactInput) => void;
  /** The facts to save, or null after showing what needs fixing. */
  submit: () => Record<string, FactValue> | null;
};

export function useDictionary(): Dictionary {
  const { data } = useLocalQuery((app) => app.kv.get<DictionaryKey[]>('dictionary'), ['reference']);

  return useMemo(() => new Dictionary(data ?? []), [data]);
}

/** Form state for a set of dictionary keys, checked against each key's value type. */
export function useFactForm(
  keys: DictionaryKey[],
  initial: Record<string, FactInput> = {},
): FactForm {
  const [inputs, setInputs] = useState<Record<string, FactInput>>(initial);
  const [touched, setTouched] = useState(false);
  const result = useMemo(() => Dictionary.collect(keys, inputs), [keys, inputs]);

  return {
    keys,
    inputs,
    errors: touched ? result.errors : {},
    set: (key, value) => setInputs((current) => ({ ...current, [key]: value })),
    submit: () => {
      if (Object.keys(result.errors).length > 0) {
        setTouched(true);

        return null;
      }

      return result.facts;
    },
  };
}
