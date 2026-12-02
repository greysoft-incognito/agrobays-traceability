export type FactValue = string | number | boolean;

export type FactSubject = 'origin' | 'batch' | 'actor' | 'site';

export type ValueType = 'string' | 'number' | 'integer' | 'boolean' | 'date' | 'enum' | 'file';

export type DictionaryKey = {
  key: string;
  label: string;
  group: string;
  value_type: ValueType;
  unit: string | null;
  options: string[];
  subjects: string[];
  help: string | null;
};

/** What a person typed or ticked for a key, before it is checked. */
export type FactInput = string | boolean;

export type ParsedFact = { value: FactValue | null; error: string | null };

type Selection = { subject?: FactSubject; groups?: string[]; except?: string[] };

/** The tenant's data dictionary as cached on the phone. Field forms are drawn from it. */
export class Dictionary {
  constructor(readonly keys: DictionaryKey[]) {}

  /** Keys a form can ask for. File keys wait for photo evidence, so they are left out. */
  select({ subject, groups, except = [] }: Selection): DictionaryKey[] {
    return this.keys.filter(
      (entry) =>
        entry.value_type !== 'file' &&
        (!subject || entry.subjects.includes(subject)) &&
        (!groups || groups.includes(entry.group)) &&
        !except.includes(entry.key) &&
        !except.includes(entry.group),
    );
  }

  find(key: string): DictionaryKey | null {
    return this.keys.find((entry) => entry.key === key) ?? null;
  }

  /** Turns what was entered into the value the key accepts. Blank input is no value, not an error. */
  static parse(entry: DictionaryKey, input: FactInput | undefined): ParsedFact {
    if (entry.value_type === 'boolean') {
      return { value: input === true, error: null };
    }

    const text = typeof input === 'string' ? input.trim() : '';

    if (text === '') {
      return { value: null, error: null };
    }

    switch (entry.value_type) {
      case 'integer':
        return /^-?\d+$/.test(text)
          ? { value: Number(text), error: null }
          : { value: null, error: 'Enter a whole number' };

      case 'number': {
        const value = Number(text.replace(',', '.'));

        return Number.isFinite(value)
          ? { value, error: null }
          : { value: null, error: 'Enter a number' };
      }

      case 'date':
        return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text))
          ? { value: text, error: null }
          : { value: null, error: 'Use the form 2026-12-01' };

      case 'enum':
        return entry.options.includes(text)
          ? { value: text, error: null }
          : { value: null, error: 'Choose one of the options' };

      default:
        return { value: text, error: null };
    }
  }

  /** Checks every key and returns the filled-in values, or the errors keyed like the inputs. */
  static collect(
    keys: DictionaryKey[],
    inputs: Record<string, FactInput>,
  ): { facts: Record<string, FactValue>; errors: Record<string, string> } {
    const facts: Record<string, FactValue> = {};
    const errors: Record<string, string> = {};

    for (const entry of keys) {
      const { value, error } = Dictionary.parse(entry, inputs[entry.key]);

      if (error) {
        errors[entry.key] = error;
      } else if (value !== null) {
        facts[entry.key] = value;
      }
    }

    return { facts, errors };
  }
}
