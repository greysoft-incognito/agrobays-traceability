import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { ReleaseNotes, ReleaseTag, buildNumber } from './release.mjs';

describe('ReleaseTag', () => {
  it('accepts tags with and without a leading v', () => {
    assert.equal(new ReleaseTag('v1.4.0').versionName, '1.4.0');
    assert.equal(new ReleaseTag('1.4.0').versionName, '1.4.0');
  });

  it('keeps the suffix in the version name and drops it from the store version', () => {
    const tag = new ReleaseTag('v2.0.1-beta.3');

    assert.equal(tag.versionName, '2.0.1-beta.3');
    assert.equal(tag.storeVersion, '2.0.1');
  });

  it('rejects tags that are not versions', () => {
    assert.throws(() => new ReleaseTag('release-7'));
  });

  it('sends a plain release to production and every test track', () => {
    assert.deepEqual(new ReleaseTag('v1.0.0').tracks, ['production', 'beta', 'alpha', 'internal']);
  });

  it('sends a GitHub pre-release to open testing and below', () => {
    assert.deepEqual(new ReleaseTag('v1.0.0', { prerelease: true }).tracks, [
      'beta',
      'alpha',
      'internal',
    ]);
  });

  it('reads the level from the tag suffix before the pre-release flag', () => {
    assert.equal(new ReleaseTag('v1.0.0-open').level, 'open');
    assert.equal(new ReleaseTag('v1.0.0-beta.2').level, 'open');
    assert.deepEqual(new ReleaseTag('v1.0.0-closed', { prerelease: true }).tracks, [
      'alpha',
      'internal',
    ]);
    assert.deepEqual(new ReleaseTag('v1.0.0-alpha.1').tracks, ['alpha', 'internal']);
    assert.deepEqual(new ReleaseTag('v1.0.0-internal').tracks, ['internal']);
  });

  it('treats an unknown suffix like no suffix', () => {
    assert.equal(new ReleaseTag('v1.0.0-rc.1').level, 'production');
    assert.equal(new ReleaseTag('v1.0.0-rc.1', { prerelease: true }).level, 'open');
  });
});

describe('buildNumber', () => {
  it('adds the run number to the base', () => {
    assert.equal(buildNumber(100, '42'), 142);
  });

  it('refuses a missing base', () => {
    assert.throws(() => buildNumber(undefined, '1'));
  });
});

describe('ReleaseNotes', () => {
  it('keeps field features and leaves out admin, fixes and chores', () => {
    const features = ReleaseNotes.features([
      'feat: English and Hausa in the field app (#43)',
      'feat: platform admins reword email and SMS messages (#41)',
      'feat(admin): template reset',
      'fix: send the device id with field bootstrap (#13)',
      'chore: bump expo',
      'feat: upload collection photos from the field app (#30)',
    ]);

    assert.deepEqual(features, ['English and Hausa', 'Upload collection photos']);
  });

  it('stays within the Play limit', () => {
    const notes = ReleaseNotes.render(
      Array.from({ length: 40 }, (_, i) => `Feature number ${i} with a longer name`),
    );

    assert.ok(notes.length <= ReleaseNotes.LIMIT);
    assert.ok(notes.startsWith('• Feature number 0'));
  });

  it('falls back when nothing user-facing changed', () => {
    assert.equal(ReleaseNotes.render([]), ReleaseNotes.FALLBACK);
  });
});
