import { Dictionary, type DictionaryKey } from './Dictionary';

const key = (entry: Partial<DictionaryKey> & Pick<DictionaryKey, 'key' | 'value_type'>) =>
  ({
    label: entry.key,
    group: 'general',
    unit: null,
    options: [],
    subjects: ['batch'],
    help: null,
    ...entry,
  }) as DictionaryKey;

const flock = key({
  key: 'flock.size',
  value_type: 'integer',
  group: 'production',
  subjects: ['origin'],
});
const feed = key({
  key: 'feed.type',
  value_type: 'enum',
  group: 'production',
  options: ['layer mash', 'pellets'],
  subjects: ['origin'],
});
const temperature = key({ key: 'hygiene.temperature_c', value_type: 'number', group: 'hygiene' });
const evidence = key({ key: 'eudr.title_deed', value_type: 'file', subjects: ['origin'] });

describe('Dictionary', () => {
  const dictionary = new Dictionary([flock, feed, temperature, evidence]);

  it('selects keys by subject and group, leaving out file keys', () => {
    expect(dictionary.select({ subject: 'origin' }).map((k) => k.key)).toEqual([
      'flock.size',
      'feed.type',
    ]);
    expect(dictionary.select({ groups: ['hygiene'] })).toEqual([temperature]);
    expect(dictionary.select({ subject: 'origin', except: ['feed.type'] })).toEqual([flock]);
  });

  it('parses input by value type and treats blanks as no value', () => {
    expect(Dictionary.parse(flock, '2400')).toEqual({ value: 2400, error: null });
    expect(Dictionary.parse(flock, '24.5').error).toBe('Enter a whole number');
    expect(Dictionary.parse(temperature, '18,5')).toEqual({ value: 18.5, error: null });
    expect(Dictionary.parse(feed, 'grass').error).toBe('Choose one of the options');
    expect(Dictionary.parse(flock, '  ')).toEqual({ value: null, error: null });
  });

  it('collects filled-in facts and reports errors by key', () => {
    expect(
      Dictionary.collect([flock, feed], { 'flock.size': '1200', 'feed.type': 'pellets' }),
    ).toEqual({
      facts: { 'flock.size': 1200, 'feed.type': 'pellets' },
      errors: {},
    });
    expect(Dictionary.collect([flock, feed], { 'flock.size': 'many' }).errors).toEqual({
      'flock.size': 'Enter a whole number',
    });
  });
});
