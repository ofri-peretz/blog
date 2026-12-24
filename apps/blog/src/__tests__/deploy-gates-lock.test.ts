// Lock: tests, lint and the build run side by side, but only `promote` puts a build on the live
// site, and it waits for all of them.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

type Job = { needs?: string | string[]; if?: string; steps: { run?: string; if?: string; "continue-on-error"?: boolean }[] };
const WORKFLOW = path.resolve(__dirname, "../../../../.github/workflows/deploy.yml");
const jobs = (parse(readFileSync(WORKFLOW, "utf-8")) as { jobs: Record<string, Job> }).jobs;
const runs = (job: string): string => (jobs[job]?.steps ?? []).map((s) => s.run ?? "").join("\n");

describe("the blog goes live only after its checks", () => {
  it("promote waits for checks and upload, with no condition that skips the wait", () => {
    expect([jobs.promote?.needs].flat().sort()).toEqual(["checks", "upload"]);
    expect(jobs.promote?.if).toBeUndefined();
  });

  it("checks runs the tests and the lint, and a failure there fails the job", () => {
    expect(runs("checks")).toContain("npm run test");
    expect(runs("checks")).toContain("npm run lint");
    for (const step of jobs.checks?.steps ?? []) expect(step["continue-on-error"] ?? step.if).toBeUndefined();
  });

  it("audit installs playwright-core, which its script imports", () => {
    expect(jobs.audit?.needs).toBe("promote");
    expect(runs("audit")).toMatch(/npm install[\s\S]*layout-audit\.mjs/);
  });

  it("only promote touches the live domain", () => {
    for (const name of Object.keys(jobs).filter((n) => n !== "promote"))
      expect(runs(name), name).not.toMatch(/vercel (promote|alias)/);
    expect(runs("upload")).toMatch(/vercel deploy --prebuilt --prod --skip-domain/);
  });
});
