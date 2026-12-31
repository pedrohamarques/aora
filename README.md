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

## Backend

The schema, access rules and storage buckets are migrations in `supabase/migrations/`.

```bash
npx supabase db reset                    # rebuild the local database and seed it
npx supabase migration new <name>        # add a migration
```

To update the hosted project, run `npx supabase login` and `npx supabase link` once, then `npx supabase db push`. Do not pass `--include-seed`: it would create the test users there.
