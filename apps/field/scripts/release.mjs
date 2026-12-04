#!/usr/bin/env node
// Prepares a field app store release from a GitHub release: version, build number, Play tracks and release notes.
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const appDir = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Play tracks each release level goes to; every level also reaches the ones below it. */
export const TRACKS = {
  production: ['production', 'beta', 'alpha', 'internal'],
  open: ['beta', 'alpha', 'internal'],
  closed: ['alpha', 'internal'],
  internal: ['internal'],
};

/** Tag suffixes that pick a release level, e.g. v1.4.0-closed or v1.4.0-beta.2. */
const LEVEL_MARKERS = {
  open: ['open', 'beta'],
  closed: ['closed', 'alpha'],
  internal: ['internal'],
};

/** A GitHub release tag read as a store version. */
export class ReleaseTag {
  constructor(tag, { prerelease = false } = {}) {
    const name = String(tag).trim().replace(/^v/i, '');
    const match = name.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);

    if (!match) {
      throw new Error(
        `"${tag}" is not a version tag. Use v1.2.3 or 1.2.3, optionally with a suffix such as -beta.1.`,
      );
    }

    this.versionName = name;
    this.storeVersion = `${match[1]}.${match[2]}.${match[3]}`;
    this.suffix = match[4] ?? null;
    this.prerelease = prerelease;
  }

  get level() {
    const marker = this.suffix?.split('.')[0].toLowerCase();

    for (const [level, words] of Object.entries(LEVEL_MARKERS)) {
      if (marker && words.includes(marker)) {
        return level;
      }
    }

    return this.prerelease ? 'open' : 'production';
  }

  get tracks() {
    return TRACKS[this.level];
  }
}

/** Build number: the field app's baseBuildNumber plus the workflow run number. */
export function buildNumber(base, run) {
  const value = Number(base) + Number(run);

  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(
      `Build number from base "${base}" and run "${run}" is not a positive whole number.`,
    );
  }

  return value;
}

/** Play Store "what's new" text, which Play caps at 500 characters per language. */
export class ReleaseNotes {
  static LIMIT = 500;
  static FALLBACK = 'Fixes and improvements.';

  /** Turns commit subjects into user-facing feature lines, leaving out admin and non-feature work. */
  static features(subjects) {
    const lines = [];

    for (const subject of subjects) {
      const match = subject.match(/^feat(?:\(([^)]*)\))?!?:\s*(.+)$/i);

      if (!match || /admin/i.test(`${match[1] ?? ''} ${match[2]}`)) {
        continue;
      }

      const text = match[2]
        .replace(/\s*\(#\d+\)\s*$/, '')
        .replace(/\s+(in|from|to) the field app\b/i, '')
        .trim();

      if (text && !lines.includes(text)) {
        lines.push(text.charAt(0).toUpperCase() + text.slice(1));
      }
    }

    return lines;
  }

  static render(features) {
    let text = '';

    for (const feature of features) {
      const line = `• ${feature}`;
      const next = text ? `${text}\n${line}` : line;

      if (next.length > ReleaseNotes.LIMIT) {
        break;
      }

      text = next;
    }

    return text || ReleaseNotes.FALLBACK;
  }
}

/** Commit subjects that changed the field app's source since the previous tag. */
function fieldCommitSubjects(tag) {
  const git = (...args) => execFileSync('git', args, { cwd: appDir, encoding: 'utf8' }).trim();
  let range = tag;

  try {
    range = `${git('describe', '--tags', '--abbrev=0', `${tag}^`)}..${tag}`;
  } catch {
    // First release: no earlier tag, so the bounded log below covers recent history.
  }

  const log = git('log', '--no-merges', '-n', '200', '--format=%s', range, '--', 'src');

  return log ? log.split('\n') : [];
}

/** Writes the version into app.json, so every build tool reading the app config sees the same numbers. */
function writeAppVersion(platform, tag, build) {
  const file = join(appDir, 'app.json');
  const app = JSON.parse(readFileSync(file, 'utf8'));

  app.expo.version = platform === 'ios' ? tag.storeVersion : tag.versionName;
  app.expo.ios = { ...app.expo.ios, buildNumber: String(build) };
  app.expo.android = { ...app.expo.android, versionCode: build };

  writeFileSync(file, `${JSON.stringify(app, null, 2)}\n`);
}

function output(values) {
  const lines = Object.entries(values).map(([key, value]) => `${key}=${value}`);

  console.log(lines.join('\n'));

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `${lines.join('\n')}\n`);
  }
}

function main() {
  const { values } = parseArgs({
    options: {
      tag: { type: 'string' },
      prerelease: { type: 'string', default: 'false' },
      run: { type: 'string' },
      platform: { type: 'string', default: 'android' },
      notes: { type: 'string' },
    },
  });

  const tag = new ReleaseTag(values.tag, { prerelease: values.prerelease === 'true' });
  const { baseBuildNumber } = JSON.parse(readFileSync(join(appDir, 'package.json'), 'utf8'));
  const build = buildNumber(baseBuildNumber, values.run);

  writeAppVersion(values.platform, tag, build);

  if (values.notes) {
    mkdirSync(values.notes, { recursive: true });
    writeFileSync(
      join(values.notes, 'whatsnew-en-US'),
      ReleaseNotes.render(ReleaseNotes.features(fieldCommitSubjects(values.tag))),
    );
  }

  output({
    version_name: tag.versionName,
    store_version: tag.storeVersion,
    build_number: build,
    level: tag.level,
    tracks: tag.tracks.join(','),
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
