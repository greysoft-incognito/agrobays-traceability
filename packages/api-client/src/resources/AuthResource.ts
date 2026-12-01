import type { LoginRequest, LoginResponse, User } from '../types';
import { Resource } from './Resource';

export class AuthResource extends Resource {
  login(credentials: LoginRequest): Promise<LoginResponse> {
    return this.http.post('/auth/login', credentials);
  }

  me(): Promise<User> {
    return this.http.get('/auth/me');
  }

  logout(): Promise<null> {
    return this.http.post('/auth/logout');
  }
}
