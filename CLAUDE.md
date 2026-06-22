# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npx expo start          # Start dev server (opens QR code for Expo Go / dev build)
npx expo start --ios    # Start and open iOS simulator
npx expo start --android # Start and open Android emulator
npx expo start --web    # Start web version
expo lint               # Run ESLint
```

To run Better Auth migrations against the database:
```bash
npx better-auth migrate
```

## Architecture

This is a React Native / Expo app for a charity raffle platform. It uses Expo Router v6 (file-based routing) with the new architecture enabled and the React Compiler experiment on.

### Routing layout

```
app/
  _layout.tsx              # Root layout: fonts, splash screen, SafeAreaProvider
  (tabs)/
    _layout.tsx            # Tab bar (currently only Home tab visible)
    index.tsx              # Home tab — thin wrapper, delegates to screens/HomeScreen
    auth/login.tsx         # Login screen (stub)
    raffles/[id].tsx       # Raffle detail screen (stub)
  api/
    auth/[...auth]+api.ts  # Better Auth catch-all API route (Expo API Routes)
```

Route files under `app/(tabs)/` are intentionally thin — they handle auth guards and redirect logic, then render screens from `screens/`. Screen logic and component composition live in `screens/`.

### Key directories

- `screens/` — full screen components (e.g. `HomeScreen.tsx`)
- `components/home/` — components used only on the home screen
- `components/shared/` — reusable UI primitives (Badge, LivePill, OrgTag, ProgressBar)
- `lib/auth.ts` — Better Auth server config (runs in Expo API Routes / Node context)
- `lib/auth-client.ts` — Better Auth client config (runs in React Native context)
- `lib/data/raffles/` — data-fetching functions (fetch-based, calls external API)
- `lib/definitions/` — TypeScript type definitions
- `theme/colors.ts` — single source of truth for Colors, Spacing, Radius, Typography

### Theme system

All styling uses constants from `theme/colors.ts`. Never use raw hex values or magic numbers in StyleSheet — import `Colors`, `Spacing`, `Radius`, or `Typography` instead.

Fonts loaded in `app/_layout.tsx`:
- `DMSans-Regular`, `DMSans-Medium`, `DMSans-SemiBold` — body text
- `DMSerifDisplay-Regular` — display/heading text (mapped to `Typography.fontFamily.serif`)

### Type definitions

`lib/definitions/nullValues.ts` defines nullable wrappers that mirror Go's `database/sql` nullable types (`NullString`, `NullInt`, `NullTime`, `NullUUID`, `NullBool`). API responses from the backend use this shape — always check `.Valid` before reading `.String`, `.Int32`, etc.

### Authentication

Better Auth with the `expo()` plugin handles auth. The server instance (`lib/auth.ts`) connects to a Neon PostgreSQL database via `DATABASE_URL`. The client (`lib/auth-client.ts`) uses `expo-secure-store` for session persistence.

**Important:** `lib/auth-client.ts` has a hardcoded `baseURL` pointing to a local dev IP (`192.168.x.x`). This needs to match the dev machine's IP when running locally. Sessions use `raffles://` as the deep-link scheme.

Auth migrations (Better Auth schema: users, session, accounts, verification) live in `better-auth_migrations/`.

### Path alias

`@/` maps to the project root (configured in `tsconfig.json`). Use it for all cross-directory imports.

### Environment variables

`DATABASE_URL` — Neon PostgreSQL connection string (used in `lib/auth.ts`, server-side only).
