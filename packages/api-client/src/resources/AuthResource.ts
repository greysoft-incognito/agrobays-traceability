import type { InviteLookup, LoginRequest, LoginResponse, NewAccount, Registration, RegistrationStatus, User } from '../types';
import { Resource } from './Resource';

export class AuthResource extends Resource {
  login(credentials: LoginRequest): Promise<LoginResponse> {
    return this.http.post('/auth/login', credentials);
  }

  registrationStatus(): Promise<RegistrationStatus> {
    return this.http.get('/auth/register/status');
  }

  /** Checks an invite code or emailed link; fails with a validation error when it no longer works. */
  invite(code: string): Promise<InviteLookup> {
    return this.http.get(`/auth/invites/${encodeURIComponent(code)}`);
  }

  async register(account: NewAccount): Promise<Registration> {
    const envelope = await this.http.postEnvelope<User, { token: string }>('/auth/register', account);

    return { user: envelope.data, token: envelope.token };
  }

  me(): Promise<User> {
    return this.http.get('/auth/me');
  }

  logout(): Promise<null> {
    return this.http.post('/auth/logout');
  }
}
