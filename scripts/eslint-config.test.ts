import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

describe("ESLint console rule", () => {
  it("rejects console.log while allowing warnings and errors", async () => {
    const eslint = new ESLint();
    const results = await eslint.lintText(
      "console.log('debug'); console.warn('warning'); console.error('error');",
      { filePath: "scripts/console-rule-fixture.mjs" }
    );

    expect(results[0].messages).toEqual(
      expect.arrayContaining([expect.objectContaining({ ruleId: "no-console", severity: 2 })])
    );
    expect(results[0].messages.filter((message) => message.ruleId === "no-console")).toHaveLength(
      1
    );
  }, 15_000);
});
