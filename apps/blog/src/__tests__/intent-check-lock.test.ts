/**
 * Every intent is checked against its own rules in CI, by provedone, not by hand.
 *
 * Ground truth when this was written (2026-11-29): 38 intents under
 * docs/sdlc/intents, none checked by any tool. provedone's default rules read a
 * folder per intent, so under them every one of ours failed its title, status
 * and sections. `--profile frontmatter` (provedone 1.2.0) reads our format as
 * written: flat `<slug>.intent.md` beside `<slug>.plan.md`, `status:` in the
 * frontmatter, `## Not doing` for the non-goals. apps/engage reads the same
 * files, so the files stay as they are.
 *
 * Decision: burgee .sdlc/decisions/D-20261129-provedone-intent-profiles.md.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../../..");
const INTENTS = path.join(ROOT, "docs/sdlc/intents");
const COMMAND = "provedone intent check --dir docs/sdlc/intents --profile frontmatter";
const manifest = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf-8")) as {
  scripts: Record<string, string>;
  devDependencies: Record<string, string>;
};

describe("every intent is checked in CI", () => {
  it("names the frontmatter profile and the intents directory in `intent:check`", () => {
    expect(manifest.scripts["intent:check"]).toBe(COMMAND);
  });

  it("runs `intent:check` in CI", () => {
    expect(readFileSync(path.join(ROOT, ".github/workflows/ci.yml"), "utf-8")).toMatch(/^\s+- run: npm run intent:check$/m);
  });

  it("pins a provedone that has the frontmatter profile (1.2.0 or later)", () => {
    const [major, minor] = (manifest.devDependencies["provedone"] ?? "0.0.0").replace(/^\D*/, "").split(".").map(Number);
    expect(major > 1 || (major === 1 && (minor ?? 0) >= 2)).toBe(true);
  });

  it("keeps every intent flat, so the profile reads each one and skips none", () => {
    const strays = readdirSync(INTENTS, { withFileTypes: true }).filter((e) => !(e.isFile() && /\.(intent|plan)\.md$/.test(e.name)));
    expect(strays.map((e) => e.name)).toEqual([]);
    expect(readdirSync(INTENTS).filter((name) => name.endsWith(".intent.md")).length).toBeGreaterThan(0);
  });

  it("records what happened in every shipped intent, so none ships on its word alone", () => {
    const bin = path.join(ROOT, "node_modules/.bin/provedone");
    const out = execFileSync(bin, [...COMMAND.split(" ").slice(1), "--json"], { cwd: ROOT, encoding: "utf-8", timeout: 60_000 });
    const report = JSON.parse(out) as { data: { intents: number; noEvidence: string[] } };
    expect(report.data.intents).toBeGreaterThan(0);
    expect(report.data.noEvidence).toEqual([]);
  });
});
