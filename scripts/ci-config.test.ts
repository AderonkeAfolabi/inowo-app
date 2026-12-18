import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const WORKFLOWS_DIR = join(ROOT, ".github/workflows");
const CI_WORKFLOW_PATH = join(WORKFLOWS_DIR, "ci.yml");

describe("CI workflow hardening", () => {
  it("pins every third-party GitHub Action to a 40-char commit SHA with a version comment", () => {
    const files = readdirSync(WORKFLOWS_DIR).filter((f) => /\.ya?ml$/.test(f));
    expect(files.length).toBeGreaterThan(0);

    const usesPattern = /^\s*-?\s*uses:\s*([^\s#]+)(?:\s*(#.*))?$/;
    const pinnedShaPattern = /^[^@]+@[0-9a-f]{40}$/;

    let checkedCount = 0;
    for (const file of files) {
      const content = readFileSync(join(WORKFLOWS_DIR, file), "utf8");
      for (const line of content.split(/\r?\n/)) {
        const match = line.match(usesPattern);
        if (!match) continue;
        const [, ref, comment] = match;
        if (ref.startsWith("./")) continue;
        checkedCount += 1;
        expect(ref, `Action "${ref}" in ${file} must be pinned to a full commit SHA`).toMatch(
          pinnedShaPattern
        );
        expect(comment?.trim(), `Action "${ref}" in ${file} should note its version`).toMatch(
          /^#\s*v\d+/
        );
      }
    }

    expect(checkedCount).toBeGreaterThan(0);
  });

  it("runs npm audit --audit-level=high as a CI step", () => {
    const ci = readFileSync(CI_WORKFLOW_PATH, "utf8");
    expect(ci).toContain("npm audit --audit-level=high");
  });

  it("runs npm run format:check in CI and fails on mis-formatted files", () => {
    const ci = readFileSync(CI_WORKFLOW_PATH, "utf8");
    expect(ci).toContain("npm run format:check");

    const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
      scripts?: Record<string, string>;
    };
    expect(pkg.scripts?.["format:check"]).toBe("prettier --check .");

    const dir = mkdtempSync(join(tmpdir(), "inowo-prettier-check-"));
    try {
      const badFile = join(dir, "bad.ts");
      writeFileSync(badFile, "const   x={a:1,b:2}\n");

      const prettierBin = join(ROOT, "node_modules/.bin/prettier");
      const badResult = spawnSync(prettierBin, ["--check", badFile], {
        cwd: ROOT,
        encoding: "utf8",
      });
      expect(badResult.status).not.toBe(0);

      const goodFile = join(dir, "good.ts");
      writeFileSync(goodFile, "export const x = { a: 1, b: 2 };\n");

      const goodResult = spawnSync(prettierBin, ["--check", goodFile], {
        cwd: ROOT,
        encoding: "utf8",
      });
      expect(goodResult.status).toBe(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("README screenshots", () => {
  it("references existing PNG screenshots under docs/screenshots/", () => {
    const readme = readFileSync(join(ROOT, "README.md"), "utf8");
    const matches = [...readme.matchAll(/!\[[^\]]*\]\((\.\/docs\/screenshots\/[^)]+\.png)\)/g)];
    const paths = matches.map((m) => m[1]);

    expect(paths).toEqual(
      expect.arrayContaining([
        "./docs/screenshots/homepage.png",
        "./docs/screenshots/events-list.png",
        "./docs/screenshots/event-detail.png",
        "./docs/screenshots/organizer-panel.png",
      ])
    );

    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const relPath of paths) {
      const fullPath = join(ROOT, relPath);
      expect(existsSync(fullPath), `${relPath} should exist`).toBe(true);
      const data = readFileSync(fullPath);
      expect(data.subarray(0, 8).equals(pngMagic), `${relPath} should be a valid PNG`).toBe(true);
    }
  });
});
