'use server';

import { ApiError } from '@agrobays/api-client';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { routes } from '@/lib/routes';

export type WaitingState = { checked: boolean };

/** Opens the workspace once the account has been added to one; otherwise says it is still waiting. */
export async function checkInvite(): Promise<WaitingState> {
  try {
    await (await api()).auth.me();
  } catch (error) {
    if (error instanceof ApiError && error.isForbidden) {
      return { checked: true };
    }

    if (error instanceof ApiError && error.isUnauthorized) {
      redirect('/login?expired=1');
    }

    throw error;
  }

  redirect(routes.home);
}
