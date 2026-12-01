import { useSyncStatusStore, type SyncStatus } from './syncStatus';

export function useSyncStatus(): SyncStatus {
  return useSyncStatusStore();
}
