import type { ConfigContext, ExpoConfig } from 'expo/config';

type Env = Record<string, string | undefined>;

/** Build profiles that install on real phones and so must talk to a real API. */
const releaseProfiles = ['preview', 'production'];

/** Checks the environment an EAS build runs with before the app config is used. */
export class ReleaseEnv {
  constructor(private readonly env: Env) {}

  get profile(): string | null {
    return this.env.EAS_BUILD_PROFILE ?? null;
  }

  get isRelease(): boolean {
    return this.profile !== null && releaseProfiles.includes(this.profile);
  }

  get usesDemoServer(): boolean {
    return this.env.EXPO_PUBLIC_API_MODE === 'mock';
  }

  /** Why this build must stop, or null when it can go ahead. */
  problem(): string | null {
    if (!this.isRelease || this.usesDemoServer || this.env.EXPO_PUBLIC_API_URL?.trim()) {
      return null;
    }

    return (
      `EXPO_PUBLIC_API_URL is not set for the "${this.profile}" build, so the app would have no server. ` +
      `Set it in the EAS "${this.profile}" environment, or set EXPO_PUBLIC_API_MODE=mock for a demo build. ` +
      'See docs/field-app-builds.md.'
    );
  }

  assert(): void {
    const problem = this.problem();

    if (problem) {
      throw new Error(problem);
    }
  }
}

export default ({ config }: ConfigContext): ExpoConfig => {
  new ReleaseEnv(process.env).assert();

  const projectId = process.env.EAS_PROJECT_ID;

  return {
    ...config,
    name: config.name ?? 'Agrobays Field',
    slug: config.slug ?? 'agrobays-field',
    ...(projectId ? { extra: { ...config.extra, eas: { projectId } } } : {}),
  };
};
