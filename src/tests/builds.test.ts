import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { builds, games } from "@/lib/builds";

const all = [...builds, ...games];

describe("builds", () => {
  it("shows ten screenshots for every project", () => {
    for (const b of all) expect(b.shots.length, b.name).toBe(10);
  });

  it("points every screenshot at a file that exists, used once", () => {
    const seen = new Set<string>();
    for (const s of all.flatMap((b) => b.shots)) {
      expect(existsSync(join(process.cwd(), "public", s.src)), s.src).toBe(true);
      expect(seen.has(s.src), s.src).toBe(false);
      seen.add(s.src);
    }
  });

  it("starts every caption with the project's name", () => {
    for (const b of all) for (const s of b.shots) expect(s.alt.startsWith(`${b.name}: `), s.alt).toBe(true);
  });
});
