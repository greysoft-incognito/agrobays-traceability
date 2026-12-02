import type { AccessLevel, User } from '@agrobays/api-client';

/** What the signed-in member may see and do in the workspace, mirroring the API's rules. */
export class AccessPolicy {
  private static readonly STAFF: AccessLevel[] = ['client_admin', 'operator'];

  constructor(
    private readonly level: AccessLevel | null,
    private readonly platformAdmin = false,
  ) {}

  static for(user: User): AccessPolicy {
    return new AccessPolicy(user.access_level, user.platform_admin ?? false);
  }

  /** Changes platform-wide settings such as open sign-ups. */
  get canManageSettings(): boolean {
    return this.platformAdmin;
  }

  /** Registers and edits actors, sites and origins, and reads identities and actor facts. */
  get canManageRegistry(): boolean {
    return this.isStaff;
  }

  /** Reads the member list and the access log. */
  get canSeeAccess(): boolean {
    return this.isStaff;
  }

  /** Invites members, changes their access level and removes them. */
  get canManageMembers(): boolean {
    return this.level === 'client_admin';
  }

  /** Invites people to sign up by email or with codes, even while sign-ups are closed. */
  get canInviteSignups(): boolean {
    return this.platformAdmin;
  }

  /** Replaces the wording and images of certificates and public pages. */
  get canManageTemplates(): boolean {
    return this.platformAdmin;
  }

  /** Sets up client workspaces and suspends or reopens them. */
  get canManageWorkspaces(): boolean {
    return this.platformAdmin;
  }

  /** Reads the workspace setup and edits its commodities and field data. */
  get canSetUpWorkspace(): boolean {
    return this.isStaff;
  }

  /** Renames the workspace, picks its default profile and toggles public lookup. */
  get canEditWorkspace(): boolean {
    return this.level === 'client_admin';
  }

  /** Reads the workspace's metered active devices and monthly charges. */
  get canSeeUsage(): boolean {
    return this.level === 'client_admin';
  }

  /** Files issued documents with an authority and follows them up. */
  get canFileDocuments(): boolean {
    return this.isStaff;
  }

  /** Saves the workspace's own credentials for filing authorities. */
  get canManageFilingCredentials(): boolean {
    return this.level === 'client_admin';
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
