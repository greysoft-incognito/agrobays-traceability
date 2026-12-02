# Agrobays Traceability clients

pnpm monorepo for the client side of the Agrobays Traceability platform. The Laravel API lives in
`agrobays-traceability-api` and owns every contract; this repo consumes them.

| Path                  | What it is                                                                 |
| --------------------- | -------------------------------------------------------------------------- |
| `apps/web`            | Next.js web app, fully server-rendered. Maps are the only client-rendered part. |
| `apps/field`          | Expo field capture app (offline-first, Android first).                     |
| `packages/api-client` | Typed API client. Generated from the API's OpenAPI spec once it is published. |
| `packages/ui`         | Design tokens (`@agrobays/ui/tokens`, DOM-free) and web primitives (`@agrobays/ui/web`). |
| `packages/config`     | Shared TypeScript and Prettier presets.                                    |

## Getting started

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev:web
```

Requires Node 22 and pnpm 10. `.npmrc` sets `node-linker=hoisted`, which Expo needs.

## Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Deploying

See [docs/DEPLOY.md](docs/DEPLOY.md) for the web app's Docker image and environment.
