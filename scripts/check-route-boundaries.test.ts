import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterEach, describe, expect, it } from "vitest";
const roots: string[] = [];
afterEach(() => roots.splice(0).forEach((root) => rmSync(root, { recursive: true, force: true })));
describe("route boundary checker", () => {
  it("reports missing loading/error files and passes when both are present", () => {
    const root = mkdtempSync(join(tmpdir(), "inowo-route-check-"));
    roots.push(root);
    const route = join(root, "events");
    mkdirSync(route);
    writeFileSync(join(route, "page.tsx"), "export default function Page() {}");
    const script = join(process.cwd(), "scripts/check-route-boundaries.mjs");
    const missing = spawnSync(process.execPath, [script, root], { encoding: "utf8" });
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("loading.tsx");
    expect(missing.stderr).toContain("error.tsx");
    writeFileSync(join(route, "loading.tsx"), "export default function Loading() {}");
    writeFileSync(join(route, "error.tsx"), '"use client"; export default function ErrorPage() {}');
    expect(spawnSync(process.execPath, [script, root], { encoding: "utf8" }).status).toBe(0);
  });
});
