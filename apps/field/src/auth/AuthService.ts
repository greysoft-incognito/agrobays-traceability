import { Platform } from 'react-native';

import type { Database } from '@/data/Database';
import type { KeyValueStore } from '@/data/KeyValueStore';
import { config } from '@/lib/config';
import { secureStorage } from '@/lib/secureStorage';
import { uuidv7 } from '@/lib/uuid';
import type { SyncEngine } from '@/sync/SyncEngine';
import type { Actor, FieldApi, OtpRequestResult } from '@/sync/types';
import { useSessionStore } from './sessionStore';

const TOKEN_KEY = 'agrobays.token';
const DEVICE_KEY = 'agrobays.device';
const DAY_MS = 86_400_000;

/** Phone + one-time-code sign-in, with a session that keeps working offline for a grace period. */
export class AuthService {
  constructor(
    private readonly api: FieldApi,
    private readonly db: Database,
    private readonly kv: KeyValueStore,
    private readonly sync: SyncEngine,
  ) {}

  async restore(): Promise<void> {
    const deviceId = await this.deviceId();
    const token = await secureStorage.get(TOKEN_KEY);
    const actor = await this.kv.get<Actor>('actor');
    const verifiedAt = await this.kv.get<string>('verified_at');
    const expired = verifiedAt
      ? Date.now() - new Date(verifiedAt).getTime() > config.offlineGraceDays * DAY_MS
      : true;

    if (!token || !actor || expired) {
      useSessionStore.setState({ status: 'signedOut', token: null, actor: null, deviceId });

      return;
    }

    useSessionStore.setState({ status: 'signedIn', token, actor, deviceId });
  }

  async requestCode(phone: string): Promise<OtpRequestResult> {
    const normalized = AuthService.normalizePhone(phone);
    const result = await this.api.requestOtp(normalized);

    useSessionStore.setState({ pendingPhone: normalized });

    return result;
  }

  async verify(code: string): Promise<void> {
    const { pendingPhone } = useSessionStore.getState();

    if (!pendingPhone) {
      throw new Error('Start again with your phone number');
    }

    const deviceId = await this.deviceId();
    const { token, actor } = await this.api.verifyOtp(
      pendingPhone,
      code,
      `${Platform.OS}-${deviceId.slice(-6)}`,
    );
    const previous = await this.kv.get<Actor>('actor');

    if (previous && previous.id !== actor.id) {
      await this.db.reset();
    }

    await secureStorage.set(TOKEN_KEY, token);
    await this.kv.set('actor', actor);
    await this.kv.set('verified_at', new Date().toISOString());
    await this.kv.set('phone', pendingPhone);

    const data = await this.api.bootstrap(token, deviceId, null);

    await this.sync.applyBootstrap(data);
    useSessionStore.setState({
      status: 'signedIn',
      token,
      actor: data.actor,
      deviceId,
      pendingPhone: null,
    });
  }

  async signOut(): Promise<void> {
    await secureStorage.remove(TOKEN_KEY);
    useSessionStore.setState({ status: 'signedOut', token: null, actor: null, pendingPhone: null });
  }

  private async deviceId(): Promise<string> {
    const existing = await secureStorage.get(DEVICE_KEY);

    if (existing) {
      return existing;
    }

    const id = uuidv7();

    await secureStorage.set(DEVICE_KEY, id);

    return id;
  }

  /** Accepts 0803…, 803… or +234803… and returns +234803…. */
  static normalizePhone(input: string): string {
    const digits = input.replace(/\D/g, '');

    if (digits.startsWith('234')) {
      return `+${digits}`;
    }

    if (digits.startsWith('0')) {
      return `+234${digits.slice(1)}`;
    }

    return `+234${digits}`;
  }
}
