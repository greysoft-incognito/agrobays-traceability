# Agrobays Field

Offline-first Expo app for field workers recording the egg chain: farm boundaries, collection, receiving, grading, packing, dispatch, crate lookup, the sync queue and corrections.

## Run it

```bash
pnpm install
pnpm --filter @agrobays/field start   # then press a, i or w
```

Sign in with any phone number. In demo mode any six-digit code works except `000000`, which shows the wrong-code error.

## Configuration

| Variable                | Purpose                                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_API_URL`   | Base URL of the Laravel API. Unset in a dev run, the app uses the demo server; preview and production builds fail without it. |
| `EXPO_PUBLIC_API_MODE`  | Set to `mock` to force the demo server even when an API URL is set.                                                           |
| `EXPO_PUBLIC_TRACE_URL` | Public crate lookup base. Labels encode `{url}/{code}`, or the bare code.                                                     |

## How data flows

- Every action is an event appended to the local `events` outbox (SQLite). `EventRecorder` writes the event and its projection in one transaction.
- `Projector` keeps local batches, origins and tasks up to date so screens work offline.
- `SyncEngine` pushes events in batches of 50, keyed by a client UUIDv7 so resends are idempotent, and pulls the bootstrap with a cursor.
- Corrections are `entry.corrected` events that supersede the original. The original stays in history.
- Crate and dispatch codes come from label ranges the server reserves for the device.

## Builds

APK and store builds, and store releases from GitHub releases, are described in [docs/field-app-builds.md](../../docs/field-app-builds.md).

## Checks

```bash
pnpm --filter @agrobays/field typecheck
pnpm --filter @agrobays/field lint
pnpm --filter @agrobays/field test
```
