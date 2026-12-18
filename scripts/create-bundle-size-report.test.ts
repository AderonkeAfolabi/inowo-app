import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("bundle size report", () => {
  it("extracts the Next.js route-size table", () => {
    const root = mkdtempSync(join(tmpdir(), "inowo-bundle-report-"));
    try {
      const buildLog = join(root, "build.log");
      writeFileSync(
        buildLog,
        [
          "Route (app)                    Size  First Load JS",
          "┌ ○ /                           1 kB        101 kB",
          "└ ƒ /events/[id]                2 kB        102 kB",
          "+ First Load JS shared by all  100 kB",
        ].join("\n"),
      );
      const report = spawnSync(
        process.execPath,
        ["scripts/create-bundle-size-report.mjs", buildLog],
        { cwd: process.cwd(), encoding: "utf8" },
      );

      expect(report.status).toBe(0);
      expect(report.stdout).toContain("## Page bundle sizes");
      expect(report.stdout).toContain("/events/[id]");
      expect(report.stdout).toContain("+ First Load JS shared by all");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
