/**
 * The Claude review skips PRs a bot opened. claude-code-action refuses
 * non-human actors and exits 1, so without the skip every weekly refresh PR
 * opened by github-actions[bot] showed a red review (#392). eslint's workflow
 * skips them the same way.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../../..");
const workflow = readFileSync(path.join(ROOT, ".github/workflows/claude-code-review.yml"), "utf-8");

describe("Claude review on bot PRs", () => {
  it("skips the review job when a bot opened the PR", () => {
    const jobIf = workflow.match(/^ {2}review:\n(?:\s*#.*\n)*\s+if: >-\n((?:\s{6}.*\n)+)/m)?.[1] ?? "";
    expect(jobIf).toContain("github.event.pull_request.user.type != 'Bot'");
  });
});
