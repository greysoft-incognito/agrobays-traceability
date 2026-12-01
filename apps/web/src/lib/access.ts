import type { AccessLevel, User } from '@agrobays/api-client';

/** What the signed-in member may see and do in the workspace, mirroring the API's rules. */
export class AccessPolicy {
  private static readonly STAFF: AccessLevel[] = ['client_admin', 'operator'];

  constructor(private readonly level: AccessLevel | null) {}

  static for(user: User): AccessPolicy {
    return new AccessPolicy(user.access_level);
  }

  /** Runs validation, reads lot results and issues certificates. */
  get canValidate(): boolean {
    return this.isStaff;
  }

  /** Switches genealogy between the full view and the buyer's pseudonymised view. */
  get canSwitchGenealogyView(): boolean {
    return this.isStaff;
  }

  private get isStaff(): boolean {
    return this.level !== null && AccessPolicy.STAFF.includes(this.level);
  }
}
