import type { InviteStatus } from '@agrobays/api-client';
import type { Tone } from '@agrobays/ui/tokens';

export const inviteStatusLooks: Record<InviteStatus, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'success' },
  used: { label: 'Used', tone: 'info' },
  expired: { label: 'Expired', tone: 'warning' },
  revoked: { label: 'Withdrawn', tone: 'neutral' },
};

/** Shows a code in two halves, the way people read it out and type it. */
export function formatCode(code: string): string {
  return code.length === 10 ? `${code.slice(0, 5)}-${code.slice(5)}` : code;
}
