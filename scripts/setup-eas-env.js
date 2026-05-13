#!/usr/bin/env node
/**
 * Sets EAS environment variables for both preview and production environments.
 * Run this from the project root after updating .env and .env.local.
 *
 *   node scripts/setup-eas-env.js
 *
 * It reads credentials from .env.local (service role) and mobile/.env (anon key).
 * You must be logged in with EAS CLI first: eas whoami
 */

import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const MOBILE = resolve(ROOT, "mobile");

function loadEnv(filePath) {
  try {
    const raw = readFileSync(filePath, "utf-8");
    const env = {};
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const idx = trimmed.indexOf("=");
      if (idx === -1) continue;
      env[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
    }
    return env;
  } catch {
    return {};
  }
}

const mobileEnv = loadEnv(resolve(MOBILE, ".env"));
const rootEnv = loadEnv(resolve(ROOT, ".env.local"));

const vars = {
  EXPO_PUBLIC_SUPABASE_URL: mobileEnv.EXPO_PUBLIC_SUPABASE_URL || rootEnv.NEXT_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: mobileEnv.EXPO_PUBLIC_SUPABASE_ANON_KEY || rootEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  EXPO_PUBLIC_EAS_PROJECT_ID: mobileEnv.EXPO_PUBLIC_EAS_PROJECT_ID || "a361f20b-1bfc-4e57-adcf-8eb284fa20ce",
  GOOGLE_MAPS_API_KEY: mobileEnv.GOOGLE_MAPS_API_KEY,
};

const missing = Object.entries(vars)
  .filter(([, v]) => !v || v.includes("<SECRET>") || v.includes("<your"))
  .map(([k]) => k);

if (missing.length > 0) {
  console.error("❌  Missing or placeholder values for:", missing.join(", "));
  console.error("    Run: node scripts/update-env.js --url <url> --anon <key> --service-role <key> first");
  process.exit(1);
}

const environments = ["preview", "production"];

function eas(args) {
  try {
    const result = execSync(`eas ${args}`, { cwd: MOBILE, encoding: "utf-8", stdio: ["pipe", "pipe", "pipe"] });
    return { ok: true, output: result };
  } catch (err) {
    return { ok: false, output: err.stderr || err.message };
  }
}

console.log("\n🔑  Setting EAS environment variables...\n");

for (const env of environments) {
  console.log(`  Environment: ${env}`);
  for (const [name, value] of Object.entries(vars)) {
    if (!value) continue;
    const isSecret = name.includes("KEY") || name.includes("SECRET");
    const visibility = isSecret ? "sensitive" : "public";
    const type = isSecret ? "secret" : "plain-text";

    // Try creating, fall back to updating if already exists
    const createResult = eas(`env:create --environment ${env} --name ${name} --value "${value}" --type ${type} --visibility ${visibility} --non-interactive`);
    if (createResult.ok) {
      console.log(`    ✅  Created ${name}`);
    } else if (createResult.output.includes("already exists")) {
      const updateResult = eas(`env:update --environment ${env} --name ${name} --value "${value}" --non-interactive`);
      console.log(updateResult.ok ? `    ✅  Updated ${name}` : `    ⚠️  Skipped ${name}: ${updateResult.output.trim()}`);
    } else {
      console.log(`    ⚠️  ${name}: ${createResult.output.trim().slice(0, 100)}`);
    }
  }
}

console.log(`
✅  EAS environment variables set.

   Trigger the Android APK build:
   cd mobile
   eas build --platform android --profile preview

   The build link will appear in the terminal and at:
   https://expo.dev/accounts/daigon2025/projects/house-so-nice-photographer/builds
`);
