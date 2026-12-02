import type { CodeAllocator } from '@/data/CodeAllocator';
import type { CorrectableType, EventPayloads } from './events';
import type { MessageKey } from '@/i18n/Translator';

type Editable = 'harvest.collected' | 'lot.received' | 'lot.graded' | 'crates.packed';

/** The one count a field worker can correct on each kind of entry, and how to rewrite the payload with it. */
export class QuantityCorrection {
  static readonly editable: Editable[] = [
    'harvest.collected',
    'lot.received',
    'lot.graded',
    'crates.packed',
  ];

  static supports(type: CorrectableType): type is Editable {
    return (QuantityCorrection.editable as string[]).includes(type);
  }

  static label(type: Editable): MessageKey {
    switch (type) {
      case 'harvest.collected':
        return 'correct.labels.collected';
      case 'lot.received':
        return 'correct.labels.received';
      case 'lot.graded':
        return 'correct.labels.graded';
      case 'crates.packed':
        return 'correct.labels.packed';
    }
  }

  static read(type: Editable, payload: EventPayloads[Editable]): number {
    switch (type) {
      case 'harvest.collected':
        return (payload as EventPayloads['harvest.collected']).quantity;
      case 'lot.received':
        return (payload as EventPayloads['lot.received']).inputs.reduce(
          (sum, input) => sum + input.counted,
          0,
        );
      case 'lot.graded':
        return (payload as EventPayloads['lot.graded']).outputs[0]?.quantity ?? 0;
      case 'crates.packed':
        return (payload as EventPayloads['crates.packed']).quantity;
    }
  }

  /** Returns the corrected payload; packing takes or drops crate codes so the code list matches the count. */
  static async write<T extends Editable>(
    type: T,
    payload: EventPayloads[T],
    value: number,
    codes: CodeAllocator,
  ): Promise<EventPayloads[T]> {
    switch (type) {
      case 'harvest.collected':
        return {
          ...(payload as EventPayloads['harvest.collected']),
          quantity: value,
        } as EventPayloads[T];

      case 'lot.received': {
        const p = payload as EventPayloads['lot.received'];
        const [first, ...rest] = p.inputs;
        const others = rest.reduce((sum, input) => sum + input.counted, 0);

        return {
          ...p,
          inputs: [{ ...first, counted: Math.max(0, value - others) }, ...rest],
        } as EventPayloads[T];
      }

      case 'lot.graded': {
        const p = payload as EventPayloads['lot.graded'];
        const [best, rejects, ...rest] = p.outputs;

        return {
          ...p,
          outputs: [
            { ...best, quantity: value },
            ...(rejects ? [{ ...rejects, quantity: Math.max(0, p.input_quantity - value) }] : []),
            ...rest,
          ],
        } as EventPayloads[T];
      }

      case 'crates.packed': {
        const p = payload as EventPayloads['crates.packed'];
        const crateCodes =
          value <= p.crate_codes.length
            ? p.crate_codes.slice(0, value)
            : [...p.crate_codes, ...(await codes.take('AB', value - p.crate_codes.length))];

        return { ...p, quantity: value, crate_codes: crateCodes } as EventPayloads[T];
      }
    }

    return payload;
  }
}
