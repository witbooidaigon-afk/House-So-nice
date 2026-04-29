#!/usr/bin/env node
// Patches react-native-css-interop/babel.js to make react-native-worklets/plugin
// optional. The package unconditionally requires it but it's only needed for
// reanimated 4+. We're on reanimated 3.x so the package is not installed.
const fs = require("fs");
const path = require("path");

const target = path.join(
  __dirname,
  "../node_modules/react-native-css-interop/babel.js"
);

if (!fs.existsSync(target)) {
  console.log("patch-css-interop-babel: target not found, skipping");
  process.exit(0);
}

const original = fs.readFileSync(target, "utf8");

const patched = original.replace(
  /\s*\/\/\s*Use this plugin in reanimated 4 and later\s*\n\s*"react-native-worklets\/plugin",/,
  ""
);

if (patched === original) {
  console.log("patch-css-interop-babel: already patched or pattern not found");
  process.exit(0);
}

fs.writeFileSync(target, patched, "utf8");
console.log("patch-css-interop-babel: patched successfully");
