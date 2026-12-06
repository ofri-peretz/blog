/*
 * hookset's pre-commit station (`hook:staged`, scripts/hook-staged.sh) lints only the staged files.
 * A commit whose staged files every linter ignores, such as a sync of the `.interlace/` tree from
 * interlace's docs-baseline, has nothing to lint and must pass: oxlint exits 1 on "No files found
 * to lint" unless told otherwise, which refused such a commit (found 2026-12-06).
 */
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "../../../..");

const staged = (...files: string[]): { status: number; output: string } => {
  try {
    const output = execFileSync("sh", ["scripts/hook-staged.sh", ...files], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: "pipe",
    });
    return { status: 0, output };
  } catch (error) {
    const failed = error as { status: number; stdout: string; stderr: string };
    return { status: failed.status, output: failed.stdout + failed.stderr };
  }
};

describe("hook:staged", () => {
  it("passes a commit whose only staged file every linter ignores", () => {
    const result = staged(
      "apps/blog/.interlace/components/scorecard/index.ts",
    );
    expect(result.output).not.toContain("No files found to lint");
    expect(result.status).toBe(0);
  }, 30_000);
});
