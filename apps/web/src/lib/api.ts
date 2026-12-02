import 'server-only';
import { AgrobaysClient, ApiError, type User } from '@agrobays/api-client';
import { MockApi } from '@agrobays/api-client/mock';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { config } from './config';
import { Session } from './session';

const shared = globalThis as typeof globalThis & { agrobaysMock?: MockApi };

/** One mock for the whole process; route handlers and pages are bundled apart but must share its state. */
const mock = config.useMockApi
  ? (shared.agrobaysMock ??= new MockApi(new URL(config.apiBaseUrl).pathname))
  : null;

function createClient(token: string | null): AgrobaysClient {
  return new AgrobaysClient({
    baseUrl: config.apiBaseUrl,
    token,
    fetch: mock?.fetch,
    init: { cache: 'no-store' },
  });
}

/** Client for calls that need no session, such as login and the public crate lookup. */
export function guestApi(): AgrobaysClient {
  return createClient(null);
}

/** Client authenticated with the signed-in user's token; sends the user to login without one. */
export const api = cache(async (): Promise<AgrobaysClient> => {
  const token = await Session.token();

  if (!token) {
    redirect('/login');
  }

  return createClient(token);
});

/** The signed-in user; someone with no active workspace is sent to wait for an invite. */
export const currentUser = cache(async (): Promise<User> => {
  try {
    return await guard((await api()).auth.me());
  } catch (error) {
    if (error instanceof ApiError && error.isForbidden) {
      redirect('/waiting');
    }

    throw error;
  }
});

/**
 * Resolves an API call for a page: an expired token goes back to login and a missing
 * record renders the not-found page. Anything else bubbles to the error boundary.
 */
export async function guard<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.isUnauthorized) {
      redirect('/login?expired=1');
    }

    if (error instanceof ApiError && error.isNotFound) {
      notFound();
    }

    throw error;
  }
}
