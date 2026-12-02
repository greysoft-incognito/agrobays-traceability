import type {
  GeneratedInviteCodes,
  InviteQuery,
  NewEmailInvites,
  NewInviteCodes,
  Paginated,
  SentEmailInvites,
  SignupInvite,
} from '../types';
import { Resource } from './Resource';

/** Sign-up invites, for platform admins. */
export class InvitesResource extends Resource {
  list(query: InviteQuery = {}): Promise<Paginated<SignupInvite>> {
    return this.http.getPage('/admin/invites', query);
  }

  /** Emails an invite to each address; addresses that already have an account come back in `registered`. */
  async inviteEmails(invites: NewEmailInvites): Promise<SentEmailInvites> {
    const envelope = await this.http.postEnvelope<SignupInvite[], { registered: string[] }>('/admin/invites/emails', invites);

    return { invites: envelope.data, registered: envelope.registered };
  }

  async generateCodes(codes: NewInviteCodes): Promise<GeneratedInviteCodes> {
    const envelope = await this.http.postEnvelope<SignupInvite[], { batch: string }>('/admin/invites/codes', codes);

    return { codes: envelope.data, batch: envelope.batch };
  }

  resend(id: number): Promise<SignupInvite> {
    return this.http.post(`/admin/invites/${id}/resend`);
  }

  revoke(ids: number[]): Promise<SignupInvite[]> {
    return this.http.post('/admin/invites/revoke', { ids });
  }
}
