import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseDiagnosis } from "@/lib/ai/parse-response";

const FULL = `## PROBLEM
Orders are retyped three times \u2014 once per system.

## VERDICT
PROCESS
The delay is a hand-off problem, not a tooling one.

## FIX FIRST
Remove the second approval.

## HOW IT WORKS
1. Person: Sales enters the order once
2. System: The order flows to the warehouse
3. AI: Flags unusual quantities

## PLAN
30: Map the flow
31-60: Pilot with one team
Days 61-90: Roll out
and train everyone

## CHANGE RISK
The warehouse lead built the old process.

## KPIS
- Order cycle time
* Retyping errors

## WATCH OUT
Do not buy a platform first.
`;

describe("AI diagnosis parser", () => {
  it("reads every section", () => {
    const d = parseDiagnosis(FULL);
    expect(d.verdict).toEqual({ level: "PROCESS", reason: "The delay is a hand-off problem, not a tooling one." });
    expect(d.fixFirst).toBe("Remove the second approval.");
    expect(d.flow).toEqual([
      { actor: "Person", text: "Sales enters the order once" },
      { actor: "System", text: "The order flows to the warehouse" },
      { actor: "AI", text: "Flags unusual quantities" },
    ]);
    expect(d.plan).toEqual([
      { day: "30", text: "Map the flow" },
      { day: "60", text: "Pilot with one team" },
      { day: "90", text: "Roll out and train everyone" },
    ]);
    expect(d.kpis).toEqual(["Order cycle time", "Retyping errors"]);
    expect(d.watchOut).toBe("Do not buy a platform first.");
    expect(d.error).toBeUndefined();
  });

  it("never lets an em-dash through", () => {
    expect(JSON.stringify(parseDiagnosis(FULL))).not.toContain("\u2014");
    expect(parseDiagnosis(FULL).problem).toBe("Orders are retyped three times, once per system.");
  });

  it("works on text that is still streaming in", () => {
    const d = parseDiagnosis(FULL.slice(0, FULL.indexOf("## FIX FIRST")));
    expect(d.problem).toBeDefined();
    expect(d.verdict?.level).toBe("PROCESS");
    expect(d.fixFirst).toBeUndefined();
    expect(parseDiagnosis("")).toEqual({});
    expect(parseDiagnosis("## VERD")).toEqual({});
  });

  it("keeps the reason when the model skips the verdict word", () => {
    expect(parseDiagnosis("## VERDICT\nHard to say yet.").verdict).toEqual({ level: null, reason: "Hard to say yet." });
  });

  it("surfaces an error section", () => {
    expect(parseDiagnosis("## ERROR\nTry an operational problem.").error).toBe("Try an operational problem.");
  });
});

describe("AI diagnosis limits", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useRealTimers();
  });

  it("allows five requests a minute per visitor, then blocks", async () => {
    const { checkRateLimit } = await import("@/lib/rate-limit");
    for (let i = 0; i < 5; i++) expect(checkRateLimit("visitor").allowed).toBe(true);
    const blocked = checkRateLimit("visitor");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(checkRateLimit("someone-else").allowed).toBe(true);
  });

  it("lets the visitor back in once the minute has passed", async () => {
    vi.useFakeTimers();
    const { checkRateLimit } = await import("@/lib/rate-limit");
    for (let i = 0; i < 6; i++) checkRateLimit("visitor");
    vi.advanceTimersByTime(61_000);
    expect(checkRateLimit("visitor").allowed).toBe(true);
  });

  it("stops at the daily cap and starts again the next day", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-22T03:00:00Z"));
    vi.stubEnv("DIAGNOSE_DAILY_CAP", "3");
    const { takeDailyBudget } = await import("@/lib/rate-limit");
    expect([1, 2, 3, 4].map(() => takeDailyBudget())).toEqual([true, true, true, false]);
    vi.setSystemTime(new Date("2026-12-23T03:00:00Z"));
    expect(takeDailyBudget()).toBe(true);
    vi.unstubAllEnvs();
  });
});
