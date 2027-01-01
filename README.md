# aora

A video sharing app built with Expo and Supabase.

## Requirements

- Node.js 26 (see `.nvmrc`)
- Docker, to run the backend locally
- Android Studio, Xcode or a phone, to run the app

## Setup

```bash
npm ci
npx supabase start   # local backend, with seed data
npm start            # Metro; then open the app on a device or emulator
```

Before `npm start`, copy `.env.example` to `.env` and fill in the two values; the app stops at startup without them. For the local backend, `npx supabase status` prints the publishable key. The URL depends on where the app runs:

| Where            | `EXPO_PUBLIC_SUPABASE_URL`             |
| ---------------- | -------------------------------------- |
| iOS simulator    | `http://127.0.0.1:54321`               |
| Android emulator | `http://10.0.2.2:54321`                |
| Phone            | `http://<computer's network IP>:54321` |

The seed data has two users, `ana@example.com` and `bia@example.com`, with the password `password123`. They exist only in the local database.

## Checks

| Command                | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run lint`         | ESLint                                        |
| `npm run format:check` | Prettier, without writing (`format` to write) |
| `npm run typecheck`    | TypeScript                                    |
| `npm test`             | App tests (Jest)                              |
| `npm run test:db`      | Database tests; needs the local backend       |

CI runs all of these, plus `npx expo-doctor`.

## End-to-end test

`.maestro/upload-and-play.yaml` signs in, uploads a video and plays it. CI does not run it.

It needs [Maestro](https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli.md) (with Java 17 or newer), an emulator or simulator, and the local backend with its seed data. Each run adds a video to that database.

```bash
npx supabase start
npx expo run:android   # or run:ios; installs the app and starts Metro
npm run test:e2e       # in a second terminal
```

The flow picks the files in the system's photo picker, whose labels change between OS versions. If it stops there, run `maestro hierarchy` with the picker open and update the selectors.

## Error reporting

Crashes and failed requests go to [Sentry](https://sentry.io/), from release builds only. Reports carry the user's id, and a replay of what led to the error with text and images masked. The setup is in `src/lib/sentry.ts`; report an error that the app catches itself with `reportError`.

A release build uploads source maps, so it needs an [organization auth token](https://docs.sentry.io/account/auth-tokens/) in the `SENTRY_AUTH_TOKEN` environment variable. Never commit it. To build without one, set `SENTRY_DISABLE_AUTO_UPLOAD=true`; stack traces then point at the minified code.

If `android/` or `ios/` was generated before Sentry was added, run `npx expo prebuild --clean` once.

## Backend

The schema, access rules and storage buckets are migrations in `supabase/migrations/`.

```bash
npx supabase db reset                    # rebuild the local database and seed it
npx supabase migration new <name>        # add a migration
npm run types:db                         # regenerate src/types/database.ts
```

To update the hosted project, run `npx supabase login` and `npx supabase link` once, then `npx supabase db push --remote`. Without `--remote` it targets the local database. Do not pass `--include-seed`: it would create the test users there.
