import { ReleaseEnv } from '../../app.config';

describe('ReleaseEnv', () => {
  it('stops a preview or production build without an API URL', () => {
    expect(new ReleaseEnv({ EAS_BUILD_PROFILE: 'preview' }).problem()).toContain(
      'EXPO_PUBLIC_API_URL is not set for the "preview" build',
    );
    expect(() =>
      new ReleaseEnv({ EAS_BUILD_PROFILE: 'production', EXPO_PUBLIC_API_URL: ' ' }).assert(),
    ).toThrow();
  });

  it('lets release builds with a URL, demo builds and local runs through', () => {
    expect(
      new ReleaseEnv({
        EAS_BUILD_PROFILE: 'preview',
        EXPO_PUBLIC_API_URL: 'https://api.example.test',
      }).problem(),
    ).toBeNull();
    expect(
      new ReleaseEnv({ EAS_BUILD_PROFILE: 'preview', EXPO_PUBLIC_API_MODE: 'mock' }).problem(),
    ).toBeNull();
    expect(new ReleaseEnv({}).problem()).toBeNull();
  });
});
