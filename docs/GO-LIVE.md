# Taking the platform live

The order to deploy the API, web app and field app in, and the settings that tie them together.
Each step links to the guide that has the full detail.

| Part      | Guide                                                                                                                         |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| API       | [DEPLOY.md](https://github.com/greysoft-incognito/agrobays-traceability-api/blob/main/docs/DEPLOY.md) in the API repository   |
| Web app   | [DEPLOY.md](DEPLOY.md)                                                                                                        |
| Field app | [field-app-builds.md](field-app-builds.md)                                                                                    |
| Running   | [RUNBOOK.md](https://github.com/greysoft-incognito/agrobays-traceability-api/blob/main/docs/RUNBOOK.md) in the API repository |

## Before you start

Decide the two public hosts, since every part needs them:

- **API host**, for example `https://api.example.com`
- **Web host**, for example `https://trace.example.com`. Certificates, invite emails and crate labels
  all point here, so changing it later leaves printed labels and issued certificates pointing at the old host.

You also need an SMS account (KudiSMS or Twilio) for field sign-in codes and a mailer for email codes
and invites.

## 1. API

Follow the API guide through "Checks after each deploy". On top of that:

- Set `APP_URL` to the API host and `WEB_URL` to the web host.
- Store `APP_KEY` in a secrets manager the day it is generated. Losing or changing it makes every
  actor's identity unreadable.
- Sign in as the seeded `admin@example.com` and replace it before anything else.
- Set `prefered_sms_channel` and check a real code arrives on a phone.

Done when `GET /up` returns 200 and `php artisan ops:check` and `php artisan pilot:rehearse` pass.

## 2. Web app

Deploy with Docker or on Cloudflare Workers, as the web guide describes.

| Variable       | Value                                               |
| -------------- | --------------------------------------------------- |
| `API_BASE_URL` | The API host **plus** `/api/v1`                     |
| `APP_URL`      | The web host, the same value as the API's `WEB_URL` |

Leave `API_MOCK` unset. Serve the app over HTTPS, or sign-in won't stick.

Done when you can sign in with the admin account, see the egg pilot workspace and open
`/c` without signing in.

## 3. Workspaces and people

In the web app, as the platform admin:

1. Create or adjust each client workspace and turn on the destination profiles it needs.
2. Turn **public lookup** on for workspaces whose crates consumers should trace. Crate pages answer
   only for those.
3. Invite office staff by email or code. Add field staff under **Access > Invite member** with the
   phone number they will sign in with on the field app; a phone that isn't a member gets no code.
4. Register farms and other actors, with their sites, in the registry.
5. Replace the default certificate logo and template wording if the client wants their own.

## 4. Field app

Set the EAS variables from the field build guide:

| Variable                | Value                                                              |
| ----------------------- | ------------------------------------------------------------------ |
| `EXPO_PUBLIC_API_URL`   | The API host **without** `/api/v1`; the app adds the path itself   |
| `EXPO_PUBLIC_TRACE_URL` | The web host plus `/c`, so a scanned label opens that crate's page |

Build the `preview` profile, install it on one phone and run a full chain before building
`production`: sign in with a registered phone, walk a boundary, collect, grade, pack and dispatch,
then scan the crate label and check the public page shows the batch.

Each active field device counts towards the client's monthly bill, so hand out phones only to
people who are working.

## 5. Go-live checks

- A certificate downloaded from the web app opens its verify link on the web host.
- An invite email's link opens the web host's sign-up page.
- A crate label scanned with an ordinary phone camera opens its public page.
- Alert contacts are set under **Settings > Operations**, so the hourly `ops:check` warnings reach someone.
- Database backups with point-in-time recovery are on, and `storage/app` or the attachments bucket
  is backed up too.
