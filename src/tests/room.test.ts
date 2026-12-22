import { describe, expect, it } from "vitest";
import { beliefs } from "@/lib/content";
import { MAX_TRUST, ON_BOARD, ending, people, rounds, trustAfter } from "@/lib/room";

const onBoard = (picks: number[]) => Object.values(trustAfter(picks)).filter((t) => t >= ON_BOARD).length;

/** Every way of playing the game: one choice per round. */
function allGames(): number[][] {
  return rounds.reduce<number[][]>(
    (games, round) => games.flatMap((g) => round.choices.map((_, i) => [...g, i])),
    [[]],
  );
}

describe("Win the Room", () => {
  it("starts everyone where the data says", () => {
    const start = trustAfter([]);
    for (const p of people) expect(start[p.id]).toBe(p.start);
  });

  it("keeps trust between 0 and the maximum in every possible game", () => {
    for (const game of allGames())
      for (const t of Object.values(trustAfter(game))) {
        expect(t).toBeGreaterThanOrEqual(0);
        expect(t).toBeLessThanOrEqual(MAX_TRUST);
      }
  });

  it("can be won, and can be lost", () => {
    const results = allGames().map(onBoard);
    expect(Math.max(...results)).toBe(people.length);
    expect(Math.min(...results)).toBeLessThan(2);
  });

  it("has a different ending for each result", () => {
    const titles = [4, 3, 2, 1].map((n) => ending(n).title);
    expect(new Set(titles).size).toBe(4);
    expect(ending(0).title).toBe(ending(1).title);
  });

  it("every round points at a belief that exists and a person in the room", () => {
    const ids = new Set(people.map((p) => p.id));
    for (const r of rounds) {
      expect(ids.has(r.who)).toBe(true);
      expect(beliefs[r.belief]).toBeDefined();
      for (const c of r.choices) for (const id of Object.keys(c.effect)) expect(ids.has(id as never)).toBe(true);
    }
  });
});
