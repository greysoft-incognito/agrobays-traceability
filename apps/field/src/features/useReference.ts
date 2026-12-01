import { useLocalQuery } from '@/FieldAppProvider';
import type { Buyer, Commodity, HygieneCheck, Vehicle } from '@/sync/types';

export function useCommodity(): Commodity {
  const { data } = useLocalQuery((app) => app.kv.get<Commodity>('commodity'), ['reference']);

  return (
    data ?? {
      key: 'eggs',
      name: 'Eggs',
      unit: 'crate',
      pieces_per_unit: 30,
      piece_name: 'egg',
      grades: ['A', 'Reject'],
    }
  );
}

export function useHygieneChecks(): HygieneCheck[] {
  return (
    useLocalQuery((app) => app.kv.get<HygieneCheck[]>('hygiene_checks'), ['reference']).data ?? []
  );
}

export function useBuyers(): Buyer[] {
  return useLocalQuery((app) => app.kv.get<Buyer[]>('buyers'), ['reference']).data ?? [];
}

export function useVehicles(): Vehicle[] {
  return useLocalQuery((app) => app.kv.get<Vehicle[]>('vehicles'), ['reference']).data ?? [];
}
