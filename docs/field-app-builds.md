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

4. Google Play: create a Play Console app for `com.agrobays.field` and upload the first bundle by hand. Later bundles go through the release workflow below.

## Building

```bash
cd apps/field
npx eas-cli build --profile preview --platform android     # testers' APK
npx eas-cli build --profile demo --platform android        # offline demo APK
```

Store builds come from the release workflow, which sets the version. A manual `production` build uses the version in `app.json`.

## Store releases

Publishing a GitHub release runs `.github/workflows/field-release.yml`. It builds a signed APK and AAB on the runner, attaches both to the release, uploads the AAB to Google Play, and builds and submits iOS through EAS. A store step whose credentials are missing is skipped with a notice; the APK and AAB are still built.

- **Version name**: the tag, with or without a leading `v` (`v1.4.0` and `1.4.0` both give `1.4.0`). iOS gets the `x.y.z` part only.
- **Build number**: `baseBuildNumber` in `apps/field/package.json` plus the workflow run number. Raise the base if Play or App Store Connect already holds a higher build.
- **Play tracks**: picked by the tag suffix, then by the GitHub pre-release flag. Each level also goes to the tracks below it.

| Release                                      | Play tracks                        |
| -------------------------------------------- | ---------------------------------- |
| `v1.4.0`                                     | production, open, closed, internal |
| `v1.4.0-open`, `-beta.N`, or any pre-release | open, closed, internal             |
| `v1.4.0-closed`, `-alpha.N`                  | closed, internal                   |
| `v1.4.0-internal`                            | internal                           |

Play's track ids are `production`, `beta` (open), `alpha` (the default closed track) and `qa` (internal).

- **What's new**: `feat:` commits that touched `apps/field/src` since the previous tag, without admin work, capped at Play's 500 characters (`whatsnew-en-US`).
- **iOS** lands in App Store Connect and TestFlight. Sending a build for App Store review stays manual.

### Secrets and variables

| Name                                             | Kind     | Used for                                                                                       |
| ------------------------------------------------ | -------- | ---------------------------------------------------------------------------------------------- |
| `ANDROID_KEYSTORE_BASE64`                        | secret   | Play upload keystore, base64. Download the EAS one with `npx eas-cli credentials -p android`.  |
| `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` | secret   | Keystore password and key alias.                                                               |
| `ANDROID_KEY_PASSWORD`                           | secret   | Key password, when it differs from the keystore password.                                      |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`               | secret   | Service account key with release rights on the app in Play Console.                            |
| `EXPO_TOKEN`                                     | secret   | EAS access: pulls the `production` environment for Android, and runs the iOS build and submit. |
| `EAS_PROJECT_ID`                                 | variable | The same project id as in step 1.                                                              |
| `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_TRACE_URL`   | variable | Only without `EXPO_TOKEN`: the server the Android build points at.                             |
| `APPLE_ASC_API_KEY_P8`                           | secret   | App Store Connect team API key (App Manager), the `.p8` file contents.                         |
| `APPLE_ASC_KEY_ID`, `APPLE_ASC_ISSUER_ID`        | secret   | That key's id and issuer id.                                                                   |
| `APPLE_ASC_APP_ID`                               | variable | The app's Apple ID in App Store Connect.                                                       |
| `APPLE_TEAM_ID`                                  | variable | Optional. The Apple team, when the account has more than one.                                  |

Without the keystore the builds are debug-signed and Play is skipped. iOS runs only when `EXPO_TOKEN`, `EAS_PROJECT_ID` and all the Apple entries are set. Run one `npx eas-cli build --profile production --platform ios` by hand first, so EAS holds the distribution certificate and provisioning profile.
