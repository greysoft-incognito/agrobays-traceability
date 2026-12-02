import { en } from './messages/en';
import { ha } from './messages/ha';
import { Translator, type Messages } from './Translator';

describe('Translator', () => {
  const english = new Translator('en', en, en);

  it('fills placeholders', () => {
    expect(english.t('origin.newPlotNamed', { name: 'Kano East' })).toContain('Kano East');
  });

  it('picks the plural form by count', () => {
    expect(english.plural('crate.steps', 1)).not.toEqual(english.plural('crate.steps', 3));
    expect(english.plural('crate.steps', 3)).toContain('3');
  });

  it('falls back to English when a message is missing', () => {
    const partial = { ...ha, common: { ...ha.common, tryAgain: undefined } } as unknown as Messages;
    const hausa = new Translator('ha', partial, en);

    expect(hausa.t('common.tryAgain')).toEqual(en.common.tryAgain);
  });

  it('returns the key when no language has it', () => {
    expect(english.t('missing.key' as never)).toEqual('missing.key');
  });

  it('splits list messages', () => {
    expect(english.list('format.days')).toHaveLength(7);
    expect(new Translator('ha', ha, en).list('format.days')).toHaveLength(7);
  });
});

describe('Hausa catalog', () => {
  const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

  const walk = (a: unknown, b: unknown, path: string[] = []): string[] =>
    typeof a === 'string'
      ? JSON.stringify(placeholders(a)) === JSON.stringify(placeholders(String(b)))
        ? []
        : [path.join('.')]
      : Object.keys(a as object).flatMap((key) =>
          walk((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], [
            ...path,
            key,
          ]),
        );

  it('uses the same placeholders as English', () => {
    expect(walk(en, ha)).toEqual([]);
  });
});
