import { parseCode } from './parseCode';

describe('parseCode', () => {
  it.each([
    ['AB-2291', 'AB-2291'],
    ['ab-2291', 'AB-2291'],
    ['https://trace.example.com/c/AB-2291', 'AB-2291'],
    ['G-0412-A', 'G-0412-A'],
    ['hello', null],
    ['https://example.com/', null],
  ])('%s → %s', (input, expected) => {
    expect(parseCode(input)).toBe(expected);
  });
});
