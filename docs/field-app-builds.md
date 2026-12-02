# Field app builds

Android builds of `apps/field` run on [EAS Build](https://docs.expo.dev/build/introduction/). Profiles live in `apps/field/eas.json`:

| Profile      | Output                     | Server                                                  |
| ------------ | -------------------------- | ------------------------------------------------------- |
| `preview`    | APK, installed from a link | `EXPO_PUBLIC_API_URL` from the `preview` environment    |
| `demo`       | APK, same as preview       | The in-app demo server, no API needed                   |
| `production` | App bundle for Google Play | `EXPO_PUBLIC_API_URL` from the `production` environment |

A `preview` or `production` build stops at the config step when `EXPO_PUBLIC_API_URL` is empty, so a release can never fall back to the demo server.

## One-time setup

Run these from `apps/field` with an Expo account that owns the project.

1. Link the project: `npx eas-cli init`. The config is dynamic (`app.config.ts`), so copy the project id it prints into an EAS variable rather than into `app.json`:

   ```bash
   npx eas-cli env:create --name EAS_PROJECT_ID --value <project-id> --environment preview --environment production --visibility plaintext
   ```

   Export the same `EAS_PROJECT_ID` in your shell before running `eas build` locally, so the CLI can find the project.

2. Point each environment at its API:

   ```bash
   npx eas-cli env:create --name EXPO_PUBLIC_API_URL --value https://<api-host> --environment preview --visibility plaintext
   npx eas-cli env:create --name EXPO_PUBLIC_API_URL --value https://<api-host> --environment production --visibility plaintext
   npx eas-cli env:create --name EXPO_PUBLIC_TRACE_URL --value https://<web-host>/trace --environment production --visibility plaintext
   ```

   `EXPO_PUBLIC_TRACE_URL` is optional; without it crate labels encode the bare code.

3. Android signing: on the first build EAS offers to generate a keystore and keeps it. Accept, unless the app already has a Play upload key, in which case upload it with `npx eas-cli credentials`.

4. Google Play submission (production only): create a Play Console app for `com.agrobays.field`, upload the first bundle by hand, then add a Google service account key with `npx eas-cli credentials` so `eas submit` can upload later ones to the internal track.

## Building

```bash
cd apps/field
npx eas-cli build --profile preview --platform android     # testers' APK
npx eas-cli build --profile demo --platform android        # offline demo APK
npx eas-cli build --profile production --platform android
npx eas-cli submit --profile production --platform android --latest
```

Version codes come from EAS (`appVersionSource: remote`) and go up on every production build.
