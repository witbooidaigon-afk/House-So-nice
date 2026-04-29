# House So Nice Field Workflow

This repo now contains two apps:

- The existing Next.js website at the repo root
- A new Expo + TypeScript photographer app in [`mobile/`](./mobile)

The mobile app writes live shoot updates to Supabase, and the website tracking dashboard reads the same data in real time.

## Local dev setup

1. Install website dependencies at the repo root:
   `npm install`
2. Install mobile dependencies:
   `cd mobile && npm install`
3. Copy the env files:
   - Root: `.env.local` from [`.env.example`](./.env.example)
   - Mobile: `mobile/.env` from [`mobile/.env.example`](./mobile/.env.example)
4. Run the Supabase SQL from [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL editor.
5. Create the photographer auth user in Supabase Auth with email/password.
6. Enable Realtime for `shoots` and `bookings` if your project has not already added them to the realtime publication.

## Environment variables

Website:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Mobile:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_EAS_PROJECT_ID` for Expo push notifications

The mobile app prefers `EXPO_PUBLIC_EAS_PROJECT_ID` from `mobile/.env` for Expo push tokens, with
`mobile/app.json` as a fallback.

## Supabase setup checklist

1. Run [`supabase/schema.sql`](./supabase/schema.sql).
2. In Supabase Auth, create the single photographer account used by the app.
3. Deploy the Edge Function:
   `supabase functions deploy notify-new-booking`
4. Add secrets for the Edge Function:
   - `SUPABASE_SERVICE_ROLE_KEY`
   - Optional fallback: `EXPO_PUSH_TOKEN`
5. Create a Database Webhook in Supabase Dashboard:
   - Table: `public.bookings`
   - Event: `INSERT`
   - Target: `notify-new-booking`
6. Open the mobile app on a real device, sign in, and allow notifications so the app can upsert the latest Expo push token into `photographer_config`.

## Run the Next.js site

From the repo root:

```bash
npm run dev
```

The live tracker is available at `/tracking`.

## Run the Expo app

From [`mobile/`](./mobile):

```bash
npm run start
```

iOS simulator:

```bash
npm run ios
```

Android emulator:

```bash
npm run android
```

Push notifications require a physical device.

## What changed

- Website bookings now POST into Supabase through `app/api/bookings/route.ts`
- The tracking page now reads `shoots` from Supabase on the server and subscribes to realtime updates on the client
- The photographer app handles login, dashboards, bookings, shoot status changes, push token sync, and live location sharing
