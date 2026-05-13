# House So Nice Finish Notes

Last reviewed: 2026-04-29

## What we already have

- [x] A Next.js website at the repo root with public marketing pages, portfolio, pricing, booking, tracking, and auth screens.
- [x] A multi-step website booking form that submits to Supabase through `app/api/bookings/route.ts`.
- [x] A Supabase schema for `bookings`, `shoots`, and `photographer_config`, including realtime publication setup in `supabase/schema.sql`.
- [x] A public tracking page that reads live shoot data from Supabase and updates in real time.
- [x] A mobile Expo app in `mobile/` for the photographer:
  - login
  - today dashboard
  - pending website bookings inbox
  - create walk-in shoots
  - convert a booking into a live shoot
  - advance shoot status
  - save stage notes
  - share current location
  - broadcast location while travelling/on site
  - sync Expo push token
- [x] A Supabase Edge Function scaffold for new-booking push alerts in `supabase/functions/notify-new-booking/index.ts`.
- [x] Setup scripts for Supabase and EAS environment variables in `scripts/`.
- [x] Root TypeScript check passes with `npm.cmd run check`.
- [x] Mobile TypeScript check passes with `npm.cmd run typecheck`.

## Biggest product decision still missing

- [ ] Decide whether `/tracking` is:
  - a public live activity board for all active shoots
  - or a private client-specific tracking portal

Why this matters:
- The current code behaves like a public live activity board.
- Some of the website copy and the auth screen suggest a private client portal with booking reference lookup.
- The backend and UI need to match one clear product direction before launch.

If we keep it public:
- remove fake client lookup inputs
- remove client-specific language
- expose only public-safe tracking data

If we make it private:
- generate booking references
- implement real lookup/auth
- filter by booking/client
- lock down public access to shoot data

## Must finish before this is truly launch-ready

- [ ] Fix the web production build.

Current result:
- `npm.cmd run build` fails on `/auth`
- confirmed error: `useSearchParams() should be wrapped in a suspense boundary at page "/auth"`
- Next also warns that `middleware.ts` is deprecated in favor of `proxy`

Relevant files:
- `components/auth/auth-panel.tsx`
- `app/auth/page.tsx`
- `middleware.ts`

- [ ] Implement a real client tracking flow or remove the fake one.

What is missing:
- the "Track Our Shoots" form does not submit or validate anything
- booking reference is only a placeholder (`HSN-2048`)
- email/mobile inputs are not used
- the button just opens `/tracking`

Relevant files:
- `components/auth/auth-panel.tsx`
- `components/booking/booking-form.tsx`
- `app/tracking/page.tsx`

- [ ] Protect private data before launch.

Current risk:
- `supabase/schema.sql` gives public read access to `shoots`
- the web tracker queries `select("*")`
- the `shoots` table currently includes client name and client email fields

What to do:
- create a public-safe tracking view/table with only fields the client should see
- or move to per-client lookup/auth and stop exposing all shoot rows publicly
- avoid public `select("*")` on a table that contains client data

Relevant files:
- `supabase/schema.sql`
- `app/tracking/page.tsx`
- `components/dashboard/dashboard-live-data.tsx`

- [ ] Decide what `/dashboard` is supposed to be.

Current state:
- `/dashboard` is only a re-export of the public tracking page
- the admin login exists, but it does not lead to a real admin-only dashboard

What to do:
- either build a real admin dashboard
- or remove the admin framing until there is private functionality behind it

Relevant files:
- `app/dashboard/page.tsx`
- `app/auth/page.tsx`
- `app/api/auth/route.ts`
- `middleware.ts`

- [ ] Replace placeholder and dead actions.

Visible placeholders:
- `Need help finding the booking reference?`
- `View All`
- `View Delivery`
- web `Logout`
- `Contact Support`
- `Need Help`

Relevant files:
- `components/auth/auth-panel.tsx`
- `components/dashboard/dashboard-content.tsx`
- `components/dashboard/dashboard-sidebar.tsx`
- `data/site.ts`

- [ ] Finish the live environment setup and verify it outside the code editor.

Still required for full operation:
- root `.env.local`
- `mobile/.env`
- Supabase schema run
- photographer auth user created
- realtime enabled for `bookings` and `shoots`
- `notify-new-booking` edge function deployed
- database webhook created for `bookings` insert
- `EXPO_PUBLIC_EAS_PROJECT_ID` set
- `GOOGLE_MAPS_API_KEY` set for Android map support

Files that matter:
- `README.md`
- `.env.example`
- `mobile/.env.example`
- `mobile/app.config.js`
- `supabase/schema.sql`
- `supabase/functions/notify-new-booking/index.ts`
- `scripts/setup-supabase.js`
- `scripts/setup-eas-env.js`

- [ ] Add `GOOGLE_MAPS_API_KEY` to the documented mobile env setup.

Why:
- the Android map config expects it in `mobile/app.config.js`
- it is referenced in setup scripts
- but it is not listed in `mobile/.env.example`

- [ ] Run one full end-to-end test on a real phone plus the website.

Minimum launch test:
1. Submit a booking on the website.
2. Confirm the booking appears in the mobile bookings tab.
3. Confirm the phone receives the push notification.
4. Create a shoot from that booking.
5. Advance status through `confirmed -> travelling -> on_site -> shooting -> editing -> delivered`.
6. Confirm `/tracking` updates in real time.
7. Turn location sharing on and confirm live location/map link updates.
8. Confirm the delivered shoot moves into recent completions.

## Important gaps that may still work partially

- [ ] Location broadcasting is foreground-only right now.

What this means:
- the app uses foreground location permission
- there is no background location task
- live GPS updates will stop if the app is closed or background behavior is restricted

Relevant files:
- `mobile/lib/location.ts`
- `mobile/app.config.js`

- [ ] The site copy is out of sync with the actual code.

Examples:
- some website copy still says tracking/mobile is "in development"
- the code already has working realtime/mobile pieces
- this makes the product sound less complete than it is

Relevant files:
- `data/site.ts`
- `components/dashboard/dashboard-content.tsx`
- `components/home/capability-section.tsx`
- `components/home/pricing-cards.tsx`

- [ ] Clean up text encoding issues.

Examples already visible in the UI/code:
- `Â·`
- `â€¢`
- `â€¦`

Relevant files include:
- `components/auth/auth-panel.tsx`
- `components/dashboard/dashboard-content.tsx`
- `components/booking/booking-form.tsx`
- several setup scripts

- [ ] Decide whether single-photographer support is enough for MVP.

Current assumption:
- one photographer account
- one shared push token row
- one active field operator model

If the business needs more than one photographer later:
- auth, assignment, notifications, and tracking ownership will need a redesign

Relevant files:
- `mobile/store/useAuthStore.ts`
- `mobile/app/(tabs)/settings.tsx`
- `supabase/schema.sql`

- [ ] Decide whether booking data should stay flattened into notes.

Current state:
- many booking details are packed into one notes string before saving
- this is okay for human review
- it is weak for filtering, automation, analytics, and structured client tracking later

Relevant files:
- `components/booking/booking-form.tsx`
- `app/api/bookings/route.ts`

## Security and hardening pass before shipping

- [ ] Replace cookie-presence auth with real session validation if `/dashboard` stays private.

Current risk:
- middleware checks only whether `hsn-admin-session` exists
- it does not validate the token on each request

- [ ] Add a real logout flow for the website.

Current state:
- the web logout link is only a placeholder

- [ ] Review secrets handling in the repo/workspace.

Notes:
- keep credentials out of committed files
- remove any plain-text credential notes from the project tree
- keep `.env.local` and `mobile/.env` local only

## Suggested finish order

1. Fix the `/auth` production build error.
2. Decide public tracker vs private client tracker.
3. Lock down public data exposure in `shoots`.
4. Finish env, Supabase, webhook, and maps configuration.
5. Replace placeholder actions and dead links.
6. Run the full real-device end-to-end test.
7. Clean up copy, encoding, and auth hardening before launch.
