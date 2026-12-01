import { create } from 'zustand';

import type { Actor } from '@/sync/types';

export type SessionState = {
  status: 'loading' | 'signedOut' | 'signedIn';
  token: string | null;
  actor: Actor | null;
  deviceId: string | null;
  pendingPhone: string | null;
};

export const useSessionStore = create<SessionState>(() => ({
  status: 'loading',
  token: null,
  actor: null,
  deviceId: null,
  pendingPhone: null,
}));
