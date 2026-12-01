import { create } from 'zustand';

export type SyncStatus = {
  online: boolean;
  syncing: boolean;
  pending: number;
  flagged: number;
  progress: { done: number; total: number } | null;
  lastSyncedAt: string | null;
  error: string | null;
};

export const useSyncStatusStore = create<SyncStatus>(() => ({
  online: true,
  syncing: false,
  pending: 0,
  flagged: 0,
  progress: null,
  lastSyncedAt: null,
  error: null,
}));
