// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidateTag }));

import { POST } from "@/app/api/revalidate-tag/route";

const SECRET = "test-value-0123456789";
const post = (authorization?: string) =>
  POST(
    new Request("http://localhost/api/revalidate-tag", {
      method: "POST",
      headers: authorization === undefined ? {} : { authorization },
    }),
  );

describe("POST /api/revalidate-tag", () => {
  beforeEach(() => {
    revalidateTag.mockClear();
    vi.stubEnv("REVALIDATE_SECRET", SECRET);
  });
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    ["a wrong secret of the same length", `Bearer ${SECRET.slice(0, -1)}X`],
    ["a wrong secret of another length", "Bearer short"],
    ["an empty secret", "Bearer "],
    ["no authorization header", undefined],
  ])("answers 401 to %s and revalidates nothing", async (_name, header) => {
    expect((await post(header)).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("revalidates every tag for the right secret", async () => {
    expect((await post(`Bearer ${SECRET}`)).status).toBe(200);
    expect(revalidateTag.mock.calls.map(([tag]) => tag)).toEqual([
      "ratchet",
      "github",
      "short-links",
    ]);
  });

  it("answers 503 when no secret is configured", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await post("Bearer ")).status).toBe(503);
  });

  // The timing leak is not visible in a status code, so pin the comparison.
  it("compares the secret in constant time", () => {
    const source = readFileSync(
      path.resolve(__dirname, "../app/api/revalidate-tag/route.ts"),
      "utf8",
    );
    expect(source).toMatch(/timingSafeEqual\(/);
    expect(source).not.toMatch(/provided\s*[!=]==?\s*secret/);
  });
});
