import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BASE_HEALTH, FINALE, STREAK, awaitingWave, finaleGlow, gridStroke, streakHead, targetHealth, turnChance, waveReached } from "@/lib/signal";

const wave = (r: number, wait = 0) => ({ x: 100, y: 100, r, strength: 1, wait });

describe("background signals", () => {
  it("starts mostly broken and is fully healthy once every part is fixed", () => {
    expect(targetHealth(0)).toBe(BASE_HEALTH);
    expect(BASE_HEALTH).toBeLessThan(0.25);
    expect(targetHealth(1)).toBe(1);
    expect(targetHealth(0.5)).toBeGreaterThan(targetHealth(0.25));
    expect(targetHealth(7)).toBe(1);
  });

  it("turns a signal healthy only once the repair wave has reached it", () => {
    expect(waveReached(100, 150, wave(40))).toBe(false);
    expect(waveReached(100, 150, wave(60))).toBe(true);
    expect(awaitingWave(100, 150, [wave(40)])).toBe(true);
    expect(awaitingWave(100, 150, [wave(40), wave(60)])).toBe(false);
  });

  it("does not hold a signal back when no wave is coming", () => {
    expect(awaitingWave(100, 150, [])).toBe(false);
  });

  it("treats a wave that has not started as having reached nothing", () => {
    expect(waveReached(100, 100, wave(0, 0.3))).toBe(false);
    expect(awaitingWave(100, 100, [wave(0, 0.3)])).toBe(true);
  });

  it("makes working signals run straighter than broken ones", () => {
    expect(turnChance(true)).toBeLessThan(turnChance(false) / 2);
  });

  it("lights the finale up quickly, then settles back to nothing", () => {
    expect(finaleGlow(0)).toBe(0);
    expect(finaleGlow(0.15)).toBeCloseTo(0.5);
    expect(finaleGlow(0.8)).toBe(1);
    expect(finaleGlow(2.5)).toBeLessThan(finaleGlow(1.5));
    expect(finaleGlow(FINALE)).toBe(0);
    expect(finaleGlow(FINALE + 5)).toBe(0);
  });

  it("warms and brightens the grid as the site is fixed, and keeps it faint", () => {
    expect(gridStroke(0)).toBe("rgba(236,239,230,0.050)");
    const alpha = (css: string) => Number(css.slice(css.lastIndexOf(",") + 1, -1));
    expect(alpha(gridStroke(1))).toBeGreaterThan(alpha(gridStroke(0)));
    expect(alpha(gridStroke(1))).toBeLessThan(0.1);
    expect(alpha(gridStroke(1, 1))).toBeLessThan(0.25);
    expect(gridStroke(1, 1).startsWith("rgba(192,214,114,")).toBe(true);
  });

  it("sends every finale streak across the screen and off it before the finale ends", () => {
    for (let row = 0; row < 40; row++) {
      const start = [...Array(40).keys()].map((k) => k / 10).find((t) => streakHead(row, t, 1920) !== null);
      expect(start).toBeLessThanOrEqual(0.9);
      expect(streakHead(row, FINALE, 1920)).toBeNull();
    }
    const head = streakHead(0, 0.5, 1920);
    expect(head).not.toBeNull();
    expect(head! - STREAK).toBeLessThan(1920);
  });
});

describe("the site's system", () => {
  let events: string[];

  beforeEach(() => {
    events = [];
    vi.resetModules();
    const target = new EventTarget();
    for (const type of ["system-wave", "system-online"]) target.addEventListener(type, () => events.push(type));
    vi.stubGlobal("window", target);
    vi.stubGlobal("document", { documentElement: { dataset: {} } });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("sends a wave for each finished part and announces the system once all four are fixed", async () => {
    const { repair, health } = await import("@/lib/system");
    repair("workflow", 0.5);
    expect(events).toEqual([]);
    repair("workflow");
    repair("playbook");
    repair("lab");
    expect(events).toEqual(["system-wave", "system-wave", "system-wave"]);
    repair("human");
    expect(health()).toBe(1);
    expect(events.slice(3)).toEqual(["system-wave", "system-online"]);
  });

  it("plays the finale only once, even if the workflow is broken and fixed again", async () => {
    const { repair } = await import("@/lib/system");
    for (const id of ["workflow", "playbook", "lab", "human"] as const) repair(id);
    repair("workflow", 0);
    repair("workflow");
    expect(events.filter((e) => e === "system-online")).toHaveLength(1);
  });
});
