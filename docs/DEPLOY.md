# Deploying the web app

The web app is a Next.js server. It talks to the API from the server only, so the browser never
needs to reach the API and the API needs no CORS rule for it.

## Image

Build from the repository root, because the app imports the workspace packages:

```bash
docker build -f apps/web/Dockerfile \
  --build-arg NEXT_PUBLIC_MAP_STYLE_URL=https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json \
  -t agrobays-web .
```

`NEXT_PUBLIC_MAP_STYLE_URL` is baked into the browser bundle, so changing it needs a rebuild. Leave
it out to use the default dark basemap.

The image runs the standalone server on port 3000 as the `node` user and has a health check on
`/login`.

## Runtime environment

| Variable       | Example                          | Notes                                                                                                                                           |
| -------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `API_BASE_URL` | `https://api.example.com/api/v1` | Include the `/api/v1` prefix.                                                                                                                   |
| `APP_URL`      | `https://trace.example.com`      | Public origin of this app. Certificate verify links and QR codes point here.                                                                    |
| `API_MOCK`     | `false`                          | Defaults to `false` in the image. `true` serves the built-in sample workspace and accepts any demo login, so never set it on a real deployment. |

```bash
docker run -d --name agrobays-web -p 3000:3000 \
  -e API_BASE_URL=https://api.example.com/api/v1 \
  -e APP_URL=https://trace.example.com \
  agrobays-web
```

## Things that must line up

- Serve the app over HTTPS. The session cookie is `Secure` in production builds, so sign-in does not
  stick over plain HTTP.
- Set the API's `WEB_URL` to this app's `APP_URL`. The API uses it for the links in certificates and
  emails.
- Run `php artisan profiles:publish` on the API after its migrations. Until a profile is published the
  Destination profiles and Validation pages are empty.
- Public crate pages (`/c/{code}`) only answer for workspaces whose `public_lookup` setting is on.

## Without Docker

```bash
pnpm install --frozen-lockfile --filter @agrobays/web...
pnpm --filter @agrobays/web build
cp -r apps/web/.next/static apps/web/.next/standalone/apps/web/.next/static
node apps/web/.next/standalone/apps/web/server.js
```

## Cloudflare Workers

`apps/web/wrangler.jsonc` deploys the app as a Worker through the OpenNext adapter. Create the Worker
in **Workers & Pages > Create application > Import a repository**, pick this repository and set:

| Setting        | Value                                                           |
| -------------- | --------------------------------------------------------------- |
| Worker name    | `agrobays-web` (must match `name` in `wrangler.jsonc`)          |
| Root directory | `/`                                                             |
| Build command  | `pnpm --filter @agrobays/web cf:build`                          |
| Deploy command | `pnpm --filter @agrobays/web exec opennextjs-cloudflare deploy` |

For preview builds of other branches, set the preview command to
`pnpm --filter @agrobays/web exec opennextjs-cloudflare upload`, or turn them off.

Set `API_BASE_URL` and `APP_URL` (table above) under the Worker's **Settings > Variables & Secrets**.
`keep_vars` stops deploys from wiping them. `NEXT_PUBLIC_MAP_STYLE_URL` is optional and goes under
**Settings > Build > Variables and secrets**, since it is baked in at build time.

Workers builds turn Cache Components off (`CLOUDFLARE_WORKERS_BUILD=true` in `cf:build`), because
OpenNext cannot run them on the Workers runtime yet. Pages render on each request instead of
streaming into a prerendered shell. The Docker image keeps them on.

To try the Worker locally, put the runtime variables in `apps/web/.dev.vars` and run
`pnpm --filter @agrobays/web cf:preview`.
