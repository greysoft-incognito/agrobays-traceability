import type { en } from './messages/en';

/** The catalog shape every language follows, with English as the source. */
export type Messages = Widen<typeof en>;

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };

type Plural = { one: string; other: string };

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

type PluralPaths<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends Plural
    ? `${P}${K}`
    : T[K] extends string
      ? never
      : PluralPaths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<Messages>;

export type PluralKey = PluralPaths<Messages>;

export type Params = Record<string, string | number>;

export type Language = 'en' | 'ha';

/** Looks up a language's messages, filling `{name}` placeholders and falling back to English. */
export class Translator {
  constructor(
    readonly language: Language,
    private readonly messages: Messages,
    private readonly fallback: Messages,
  ) {}

  t(key: MessageKey, params?: Params): string {
    const template =
      Translator.lookup(this.messages, key) ?? Translator.lookup(this.fallback, key) ?? key;

    return Translator.fill(template, params);
  }

  /** Picks the `one` or `other` form for the count, which is also available as `{count}`. */
  plural(key: PluralKey, count: number, params?: Params): string {
    return this.t(`${key}.${count === 1 ? 'one' : 'other'}` as MessageKey, { count, ...params });
  }

  /** A list kept as one comma-separated message, such as the names of the days. */
  list(key: MessageKey): string[] {
    return this.t(key).split(',');
  }

  private static lookup(messages: Messages, key: string): string | null {
    let node: unknown = messages;

    for (const part of key.split('.')) {
      if (typeof node !== 'object' || node === null) {
        return null;
      }

      node = (node as Record<string, unknown>)[part];
    }

    return typeof node === 'string' ? node : null;
  }

  private static fill(template: string, params?: Params): string {
    if (!params) {
      return template;
    }

    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      params[name] !== undefined ? String(params[name]) : match,
    );
  }
}
