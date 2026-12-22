import { describe, expect, it } from "vitest";
import { ADOPTION_STICKS, adoption, simulate } from "@/lib/lab/engine";
import { scenarios } from "@/lib/lab/scenarios";

describe.each(scenarios)("Diagnostic Lab: $name", (scenario) => {
  const { picks, moves } = scenario.recommended;

  it("the recommended plan fits the budget and the team", () => {
    const chosen = scenario.interventions.filter((i) => picks.includes(i.id));
    expect(chosen).toHaveLength(picks.length);
    expect(chosen.reduce((sum, i) => sum + i.cost, 0)).toBeLessThanOrEqual(scenario.constraints.budget);
    expect(chosen.reduce((sum, i) => sum + i.people, 0)).toBeLessThanOrEqual(scenario.constraints.people);
  });

  it("the recommended plan with the right diagnosis wins", () => {
    const out = simulate(scenario, picks, "root", moves);
    expect(out.adoption).toBeGreaterThanOrEqual(ADOPTION_STICKS);
    expect(out.score).toBeGreaterThanOrEqual(85);
    expect(out.verdict).toBe(scenario.winVerdict);
  });

  it("the same plan with no change work scores lower", () => {
    const withPeople = simulate(scenario, picks, "root", moves);
    const without = simulate(scenario, picks, "root", []);
    expect(without.adoption).toBeLessThan(withPeople.adoption);
    expect(without.score).toBeLessThan(withPeople.score);
  });

  it("doing nothing changes nothing", () => {
    const out = simulate(scenario, [], null, []);
    for (const m of scenario.metrics) expect(out.after[m.key]).toBe(m.start);
    expect(out.score).toBe(0);
  });

  it("a better diagnosis never scores worse", () => {
    const score = (d: "root" | "partial" | "symptom") => simulate(scenario, picks, d, moves).score;
    expect(score("root")).toBeGreaterThanOrEqual(score("partial"));
    expect(score("partial")).toBeGreaterThanOrEqual(score("symptom"));
  });

  it("scores and adoption stay in range for every single move", () => {
    for (const item of scenario.interventions) {
      for (const move of scenario.changeMoves) {
        const out = simulate(scenario, [item.id], "symptom", [move.id]);
        expect(out.score).toBeGreaterThanOrEqual(0);
        expect(out.score).toBeLessThanOrEqual(100);
        expect(out.adoption).toBeGreaterThanOrEqual(10);
        expect(out.adoption).toBeLessThanOrEqual(95);
      }
    }
    expect(adoption(scenario, [])).toBeLessThan(ADOPTION_STICKS);
  });

  it("a move that depends on another warns when the other is missing", () => {
    const dependent = scenario.interventions.find((i) => i.needs);
    if (!dependent?.needs) return;
    const alone = simulate(scenario, [dependent.id], null, moves).notes[0];
    expect(alone.lesson).toBe(dependent.needs.lesson);
    expect(alone.tone).not.toBe("good");
  });

  it("every id the scenario refers to exists", () => {
    const items = new Set(scenario.interventions.map((i) => i.id));
    const metrics = new Set(scenario.metrics.map((m) => m.key));
    const people = new Set(scenario.stakeholders.map((s) => s.id));
    const changeMoves = new Set(scenario.changeMoves.map((m) => m.id));
    for (const i of scenario.interventions) {
      for (const key of Object.keys(i.effect)) expect(metrics.has(key), `${i.id} → ${key}`).toBe(true);
      if (i.needs) expect(items.has(i.needs.id), `${i.id} needs ${i.needs.id}`).toBe(true);
    }
    for (const m of scenario.changeMoves)
      for (const key of Object.keys(m.effect)) expect(people.has(key), `${m.id} → ${key}`).toBe(true);
    for (const id of moves) expect(changeMoves.has(id), id).toBe(true);
    expect(scenario.areas.every((a) => a.hypotheses.some((h) => h.verdict === "root"))).toBe(true);
  });
});
