#!/usr/bin/env node
/**
 * Updates .env and .env.local with real Supabase credentials.
 *
 * Usage:
 *   node scripts/update-env.js \
 *     --url https://xxxx.supabase.co \
 *     --anon eyJhbGc... \
 *     --service-role eyJhbGc...
 */

import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

function parseArgs() {
  const args = process.argv.slice(2);
  const result = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--url") result.url = args[++i];
    else if (args[i] === "--anon") result.anon = args[++i];
    else if (args[i] === "--service-role") result.serviceRole = args[++i];
    else if (args[i] === "--google-maps") result.googleMaps = args[++i];
  }
  return result;
}

function updateEnvFile(filePath, replacements) {
  let content;
  try {
    content = readFileSync(filePath, "utf-8");
  } catch {
    // Create from scratch
    content = "";
  }

  for (const [key, value] of Object.entries(replacements)) {
    const pattern = new RegExp(`^${key}=.*$`, "m");
    if (pattern.test(content)) {
      content = content.replace(pattern, `${key}=${value}`);
    } else {
      content += `\n${key}=${value}`;
    }
  }

  writeFileSync(filePath, content.trimStart());
  console.log(`  Updated: ${filePath}`);
}

const args = parseArgs();

if (!args.url || !args.anon || !args.serviceRole) {
  console.error("Usage: node scripts/update-env.js --url <url> --anon <key> --service-role <key> [--google-maps <key>]");
  process.exit(1);
}

console.log("\n🔧  Updating environment files...\n");

// Update mobile/.env
updateEnvFile(resolve(ROOT, "mobile/.env"), {
  EXPO_PUBLIC_SUPABASE_URL: args.url,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: args.anon,
  ...(args.googleMaps ? { GOOGLE_MAPS_API_KEY: args.googleMaps } : {}),
});

// Update .env.local (Next.js)
updateEnvFile(resolve(ROOT, ".env.local"), {
  NEXT_PUBLIC_SUPABASE_URL: args.url,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: args.anon,
  SUPABASE_SERVICE_ROLE_KEY: args.serviceRole,
});

console.log("\n✅  Done. Now run:\n   node scripts/setup-supabase.js\n");
