/*
 * Lock: hookset's mutation station runs in the pre-push hook, on the lines a push changed.
 *
 * `hook:mutation` (scripts/hook-mutation.sh) runs oxmutate with `--since origin/main` in each app
 * with an oxmutate.config.json and a changed src/ file. Held: the script is declared, oxmutate is a
 * devDependency (under jsdom a run from the npx cache errors on every mutant, burgee#1923), the
 * config mutates the blog's logic and not its tests, the diff is read relative to the app (without
 * it no changed line matches and 0 mutants run), and the lane observes unless MUTATION_MODE=enforce.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "../../../..");
const SCRIPT = join(ROOT, "scripts/hook-mutation.sh");
const CONFIG = join(ROOT, "apps/blog/oxmutate.config.json");
const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
  scripts: Record<string, string>;
  devDependencies: Record<string, string>;
};

describe("the mutation station runs on the changed lines", () => {
  it("declares hook:mutation and installs oxmutate in the project", () => {
    expect(
      pkg.scripts["hook:mutation"],
      'fix: add "hook:mutation": "sh scripts/hook-mutation.sh"',
    ).toBe("sh scripts/hook-mutation.sh");
    expect(
      pkg.devDependencies.oxmutate,
      "fix: npm install -D -E oxmutate",
    ).toMatch(/^2\./);
    expect(existsSync(SCRIPT), `${SCRIPT} is missing`).toBe(true);
  });

  it("mutates the blog's logic and not its tests", () => {
    expect(existsSync(CONFIG), "fix: add apps/blog/oxmutate.config.json").toBe(
      true,
    );
    const config = JSON.parse(readFileSync(CONFIG, "utf8")) as {
      mutate: string[];
    };
    expect(config.mutate).toEqual(
      expect.arrayContaining([
        "src/lib/**/*.ts",
        "src/app/go/**/*.ts",
        "!src/**/*.test.ts",
      ]),
    );
  });

  it("reads the diff relative to the app, mutates only changed lines, observes by default", () => {
    const code = readFileSync(SCRIPT, "utf8").replace(/^\s*#.*$/gm, "");
    expect(code).toMatch(/for config in apps\/\*\/oxmutate\.config\.json/);
    expect(code).toMatch(
      /GIT_CONFIG_KEY_0=diff\.relative GIT_CONFIG_VALUE_0=true/,
    );
    expect(code).toMatch(/npx --no oxmutate run --since "\$base"/);
    expect(code).toMatch(/mode=\$\{MUTATION_MODE:-observe\}/);
    expect(code).toMatch(/enforce\) brk="--break 100"/);
  });
});
