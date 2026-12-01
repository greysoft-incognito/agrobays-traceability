import 'server-only';
import { cookies } from 'next/headers';
import { config } from './config';

export const SESSION_COOKIE = 'agb_session';

const THIRTY_DAYS = 60 * 60 * 24 * 30;

/** Holds the API token in an httpOnly cookie, so browser code never sees it. */
export class Session {
  static async token(): Promise<string | null> {
    return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
  }

  static async start(token: string, expiresAt: string | null): Promise<void> {
    const maxAge = expiresAt
      ? Math.max(Math.floor((Date.parse(expiresAt) - Date.now()) / 1000), 0)
      : THIRTY_DAYS;

    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: config.secureCookies,
      sameSite: 'lax',
      path: '/',
      maxAge,
    });
  }

  static async end(): Promise<void> {
    (await cookies()).delete(SESSION_COOKIE);
  }
}
