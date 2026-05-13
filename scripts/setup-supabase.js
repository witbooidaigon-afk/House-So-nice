#!/usr/bin/env node
/**
 * Supabase project bootstrap script.
 * Run after creating the Supabase project and filling in .env.local:
 *   node scripts/setup-supabase.js
 */

import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// ---------------------------------------------------------------------------
// Load .env.local (the Next.js env file with the service role key)
// ---------------------------------------------------------------------------
function loadEnv(filePath) {
  try {
    const raw = readFileSync(filePath, "utf-8");
    const env = {};
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      const key = trimmed.slice(0, idx).trim();
      const value = trimmed.slice(idx + 1).trim();
      env[key] = value;
    }
    return env;
  } catch {
    return {};
  }
}

const env = {
  ...loadEnv(resolve(ROOT, ".env.local")),
  ...process.env,
};

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL || env.EXPO_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || SUPABASE_URL.includes("<SECRET>")) {
  console.error("❌  NEXT_PUBLIC_SUPABASE_URL is missing or still a placeholder in .env.local");
  process.exit(1);
}
if (!SERVICE_ROLE_KEY || SERVICE_ROLE_KEY.includes("<SECRET>")) {
  console.error("❌  SUPABASE_SERVICE_ROLE_KEY is missing or still a placeholder in .env.local");
  process.exit(1);
}

const PROJECT_REF = new URL(SUPABASE_URL).hostname.split(".")[0];
const PHOTOGRAPHER_EMAIL = process.env.PHOTOGRAPHER_EMAIL || "photographer@housesonice.com";
const PHOTOGRAPHER_PASSWORD = process.env.PHOTOGRAPHER_PASSWORD;

if (!PHOTOGRAPHER_PASSWORD) {
  console.error("❌  Set PHOTOGRAPHER_PASSWORD as an env var before running this script.");
  console.error("    Example:  PHOTOGRAPHER_PASSWORD=MySecurePass123 node scripts/setup-supabase.js");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function adminFetch(path, options = {}) {
  const url = `${SUPABASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SERVICE_ROLE_KEY}`,
      "apikey": SERVICE_ROLE_KEY,
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { ok: res.ok, status: res.status, body };
}

function isMissingTable(status, body) {
  return status === 404 || (typeof body === "object" && body?.code === "PGRST205");
}

function isMissingColumn(status, body) {
  return status === 400 && typeof body === "object" && body?.code === "42703";
}

function printMigrationInstructions() {
  console.log(`
-- Database migration files still needed
   Run these SQL files in order after supabase/schema.sql:
   1. supabase/migrations/001_profiles.sql
   2. supabase/migrations/002_update_bookings.sql
   3. supabase/migrations/003_payments.sql
   4. supabase/migrations/004_refund_requests.sql
   5. supabase/migrations/005_booking_events.sql
   6. supabase/migrations/006_photographer_locations.sql
`);
}

async function verifyCurrentMigrations() {
  console.log("\n-- Checking newer app migrations...");

  const migrationGaps = [];
  const bookingColumnsRes = await adminFetch(
    "/rest/v1/bookings?select=id,client_id,booking_status,payment_status&limit=1"
  );

  if (bookingColumnsRes.ok || bookingColumnsRes.status === 416) {
    console.log("   OK   bookings has migrated client/payment columns");
  } else if (isMissingColumn(bookingColumnsRes.status, bookingColumnsRes.body)) {
    console.log("   FAIL bookings is missing columns from 002_update_bookings.sql");
    migrationGaps.push("supabase/migrations/002_update_bookings.sql");
  } else {
    console.log(
      `   WARN unexpected bookings migration response (${bookingColumnsRes.status}):`,
      bookingColumnsRes.body
    );
    return false;
  }

  const requiredTables = [
    ["profiles", "supabase/migrations/001_profiles.sql"],
    ["payments", "supabase/migrations/003_payments.sql"],
    ["refund_requests", "supabase/migrations/004_refund_requests.sql"],
    ["booking_events", "supabase/migrations/005_booking_events.sql"],
    ["photographer_locations", "supabase/migrations/006_photographer_locations.sql"],
  ];

  for (const [tableName, migrationFile] of requiredTables) {
    const tableRes = await adminFetch(`/rest/v1/${tableName}?select=id&limit=1`);

    if (tableRes.ok || tableRes.status === 416) {
      console.log(`   OK   ${tableName} table exists`);
      continue;
    }

    if (isMissingTable(tableRes.status, tableRes.body)) {
      console.log(`   FAIL ${tableName} table is missing (${migrationFile})`);
      migrationGaps.push(migrationFile);
      continue;
    }

    console.log(`   WARN unexpected ${tableName} response (${tableRes.status}):`, tableRes.body);
    return false;
  }

  if (migrationGaps.length > 0) {
    console.log("\n   Base tables exist, but this project is missing newer app migrations.");
    printMigrationInstructions();
    return false;
  }

  return true;
}

// ---------------------------------------------------------------------------
// Step 1: Verify tables exist
// ---------------------------------------------------------------------------
async function verifySchema() {
  console.log("\n── Checking database schema...");
  const { ok, status, body } = await adminFetch("/rest/v1/shoots?select=id&limit=1");

  if (ok || status === 416) {
    console.log("   ✅  shoots table exists");
  } else if (status === 404 || (typeof body === "object" && body?.code === "42P01")) {
    console.log("   ❌  shoots table not found — run supabase/schema.sql in the Supabase Dashboard SQL Editor first");
    console.log("       Dashboard → SQL Editor → paste supabase/schema.sql → Run");
    return false;
  } else {
    console.log(`   ⚠️  Unexpected response (${status}):`, body);
    return false;
  }

  const { ok: ok2, status: status2 } = await adminFetch("/rest/v1/bookings?select=id&limit=1");
  if (ok2 || status2 === 416) {
    console.log("   ✅  bookings table exists");
  } else {
    console.log("   ❌  bookings table not found — run supabase/schema.sql first");
    return false;
  }

  return true;
}

// ---------------------------------------------------------------------------
// Step 2: Create photographer auth user
// ---------------------------------------------------------------------------
async function createPhotographerUser() {
  console.log("\n── Creating photographer auth user...");

  // Check if user already exists
  const listRes = await adminFetch("/auth/v1/admin/users?page=1&per_page=50");
  if (listRes.ok) {
    const users = listRes.body?.users ?? [];
    const existing = users.find((u) => u.email === PHOTOGRAPHER_EMAIL);
    if (existing) {
      console.log(`   ✅  User ${PHOTOGRAPHER_EMAIL} already exists (id: ${existing.id})`);
      return existing;
    }
  }

  const { ok, status, body } = await adminFetch("/auth/v1/admin/users", {
    method: "POST",
    body: JSON.stringify({
      email: PHOTOGRAPHER_EMAIL,
      password: PHOTOGRAPHER_PASSWORD,
      email_confirm: true,
      user_metadata: { role: "photographer" },
    }),
  });

  if (ok) {
    console.log(`   ✅  Created user ${PHOTOGRAPHER_EMAIL} (id: ${body.id})`);
    return body;
  } else {
    console.error(`   ❌  Failed to create user (${status}):`, body);
    return null;
  }
}

// ---------------------------------------------------------------------------
// Step 3: Verify photographer_config row
// ---------------------------------------------------------------------------
async function verifyPhotographerConfig() {
  console.log("\n── Verifying photographer_config...");
  const { ok, status } = await adminFetch("/rest/v1/photographer_config?id=eq.1&select=id&limit=1");
  if (ok) {
    console.log("   ✅  photographer_config row exists");
  } else {
    console.log(`   ⚠️  Unexpected (${status}) — run supabase/schema.sql first`);
  }
}

// ---------------------------------------------------------------------------
// Step 4: Print edge function + webhook instructions
// ---------------------------------------------------------------------------
function printEdgeFunctionInstructions() {
  console.log(`
── Edge Function & Webhook setup
   The edge function code is at: supabase/functions/notify-new-booking/index.ts

   Option A — Supabase Dashboard (no CLI needed):
   1. Dashboard → Edge Functions → Create new function
   2. Name it: notify-new-booking
   3. Paste the contents of supabase/functions/notify-new-booking/index.ts
   4. Set secrets:
        SUPABASE_URL          = ${SUPABASE_URL}
        SUPABASE_SERVICE_ROLE_KEY = (from your .env.local)
        EXPO_PUSH_TOKEN       = (optional — the app syncs this dynamically)
   5. Deploy

   Option B — Supabase CLI:
   1. Install: https://supabase.com/docs/guides/cli/getting-started
   2. supabase login
   3. supabase link --project-ref ${PROJECT_REF}
   4. supabase functions deploy notify-new-booking
   5. supabase secrets set SUPABASE_SERVICE_ROLE_KEY=xxx EXPO_PUSH_TOKEN=xxx

── Database Webhook (after deploying the edge function):
   Dashboard → Database → Webhooks → Create a new hook
     • Name: on-booking-insert
     • Table: bookings
     • Events: INSERT
     • Webhook URL: ${SUPABASE_URL}/functions/v1/notify-new-booking
     • Headers: Authorization: Bearer <service_role_key>
`);
}

// ---------------------------------------------------------------------------
// Step 5: Print EAS env setup commands
// ---------------------------------------------------------------------------
function printEasEnvCommands() {
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "<your-anon-key>";
  const easProjectId = env.EXPO_PUBLIC_EAS_PROJECT_ID || "a361f20b-1bfc-4e57-adcf-8eb284fa20ce";
  const mapsKey = env.GOOGLE_MAPS_API_KEY || "<your-google-maps-key>";

  console.log(`
── EAS Environment Variables
   Run these from the mobile/ directory to embed env vars in the cloud build:

   cd mobile
   eas env:create --environment production --name EXPO_PUBLIC_SUPABASE_URL --value "${SUPABASE_URL}" --type plain-text --visibility public
   eas env:create --environment production --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "${anonKey}" --type secret --visibility sensitive
   eas env:create --environment production --name EXPO_PUBLIC_EAS_PROJECT_ID --value "${easProjectId}" --type plain-text --visibility public
   eas env:create --environment production --name GOOGLE_MAPS_API_KEY --value "${mapsKey}" --type secret --visibility sensitive

   Same for the preview environment:
   eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value "${SUPABASE_URL}" --type plain-text --visibility public
   eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "${anonKey}" --type secret --visibility sensitive
   eas env:create --environment preview --name EXPO_PUBLIC_EAS_PROJECT_ID --value "${easProjectId}" --type plain-text --visibility public
   eas env:create --environment preview --name GOOGLE_MAPS_API_KEY --value "${mapsKey}" --type secret --visibility sensitive

   Then trigger the Android preview build:
   eas build --platform android --profile preview
`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  console.log(`\n🏠  House So Nice — Supabase Bootstrap`);
  console.log(`    Project: ${SUPABASE_URL}`);
  console.log(`    Ref:     ${PROJECT_REF}`);

  const schemaOk = await verifySchema();
  if (!schemaOk) {
    console.log("\n⚠️  Run supabase/schema.sql first, then re-run this script.");
    printEdgeFunctionInstructions();
    printEasEnvCommands();
    process.exit(1);
  }

  const migrationsOk = await verifyCurrentMigrations();
  if (!migrationsOk) {
    printEdgeFunctionInstructions();
    printEasEnvCommands();
    process.exit(1);
  }

  await createPhotographerUser();
  await verifyPhotographerConfig();
  printEdgeFunctionInstructions();
  printEasEnvCommands();

  console.log("\n✅  Supabase bootstrap complete.\n");
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
