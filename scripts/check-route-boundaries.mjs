#!/usr/bin/env node
import { existsSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";

// These routes are synchronous shells or client-only entry points and intentionally
// have inline empty/error states rather than route-level loading/error UI.
const EXCEPTIONS = new Set([".", "dashboard", "tickets"]);
const root = resolve(process.argv[2] ?? "app");
function pageDirs(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const child = join(dir, entry.name);
    if (existsSync(join(child, "page.tsx"))) found.push(child);
    found.push(...pageDirs(child));
  }
  return found;
}
const routes = [...(existsSync(join(root, "page.tsx")) ? [root] : []), ...pageDirs(root)];
const missing = [];
for (const dir of routes) {
  const route = relative(root, dir).replaceAll("\\", "/") || ".";
  if (EXCEPTIONS.has(route)) continue;
  for (const file of ["loading.tsx", "error.tsx"]) {
    if (!existsSync(join(dir, file)))
      missing.push(`app/${route === "." ? "" : route + "/"}${file}`);
  }
}
if (missing.length) {
  console.error("Missing route boundaries:");
  missing.forEach((file) => console.error(`  - ${file}`));
  process.exitCode = 1;
} else
  process.stdout.write(
    `Route boundary check passed (${routes.length} routes; ${EXCEPTIONS.size} documented exceptions).\n`
  );
