import type { CodeAllocator } from '@/data/CodeAllocator';
import { QuantityCorrection } from './QuantityCorrection';

const codes = {
  take: jest.fn(async (_prefix: string, count: number) =>
    Array.from({ length: count }, (_, i) => `AB-${3000 + i}`),
  ),
} as unknown as CodeAllocator;

describe('QuantityCorrection', () => {
  it('drops crate codes when a pack count goes down', async () => {
    const corrected = await QuantityCorrection.write(
      'crates.packed',
      { source_code: 'G-0414-A', crate_codes: ['AB-1', 'AB-2', 'AB-3'], quantity: 3 },
      2,
      codes,
    );

    expect(corrected).toEqual({
      source_code: 'G-0414-A',
      crate_codes: ['AB-1', 'AB-2'],
      quantity: 2,
    });
  });

  it('reserves new crate codes when a pack count goes up', async () => {
    const corrected = await QuantityCorrection.write(
      'crates.packed',
      { source_code: 'G-0414-A', crate_codes: ['AB-1'], quantity: 1 },
      3,
      codes,
    );

    expect(corrected.crate_codes).toEqual(['AB-1', 'AB-3000', 'AB-3001']);
  });

  it('keeps grading balanced by moving the difference to rejects', async () => {
    const payload = {
      lot_code: 'AG-1',
      input_quantity: 42,
      outputs: [
        { batch_code: 'G-1-A', grade: 'A', quantity: 40 },
        { batch_code: 'G-1-R', grade: 'Reject', quantity: 2 },
      ],
      hygiene: [],
    };
    const corrected = await QuantityCorrection.write('lot.graded', payload, 38, codes);

    expect(corrected.outputs.map((o) => o.quantity)).toEqual([38, 4]);
    expect(QuantityCorrection.read('lot.graded', corrected)).toBe(38);
  });
});
