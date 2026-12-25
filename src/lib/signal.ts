/**
 * The numbers behind the page background, kept apart from the canvas so they can be tested.
 * The background is the site's system: mostly red and erratic at first, lime and orderly once fixed.
 */

/** A ring that spreads from where something was fixed. `wait` delays its start, in seconds. */
export type Wave = { x: number; y: number; r: number; strength: number; wait: number };

/** Share of signals that are healthy before anything is fixed. */
export const BASE_HEALTH = 0.15;

/** How long the "all systems go" finale lasts, in seconds. */
export const FINALE = 3.4;

/** Share of signals that should be healthy, given how much of the site is fixed (0 to 1). */
export function targetHealth(system: number) {
  return BASE_HEALTH + (1 - BASE_HEALTH) * Math.min(1, Math.max(0, system));
}

/** Whether a wave's front has passed a point. A wave that has not started has reached nothing. */
export function waveReached(x: number, y: number, wave: Wave) {
  return wave.wait <= 0 && Math.hypot(x - wave.x, y - wave.y) <= wave.r;
}

/** Whether a signal should hold its red colour for now: a wave is still on its way to it. */
export function awaitingWave(x: number, y: number, waves: readonly Wave[]) {
  return waves.length > 0 && !waves.some((wave) => waveReached(x, y, wave));
}

/** Broken signals wander; working ones mostly run straight. */
export function turnChance(good: boolean) {
  return good ? 0.14 : 0.45;
}

/** Finale brightness over time: a quick rise, a short hold, then a slow settle back to 0. */
export function finaleGlow(t: number) {
  if (t <= 0 || t >= FINALE) return 0;
  if (t < 0.3) return t / 0.3;
  if (t < 1.2) return 1;
  const left = 1 - (t - 1.2) / (FINALE - 1.2);
  return left * left;
}

/** Grid line colour: pale and faint when broken, warmer and a touch brighter as the site is fixed. */
export function gridStroke(fixed: number, glow = 0) {
  const mix = Math.min(1, Math.max(0, fixed) * 0.8 + glow);
  const channel = (from: number, to: number) => Math.round(from + (to - from) * mix);
  const alpha = 0.05 + Math.max(0, fixed) * 0.03 + glow * 0.14;
  return `rgba(${channel(236, 192)},${channel(239, 214)},${channel(230, 114)},${alpha.toFixed(3)})`;
}

/**
 * Finale: one streak per grid row races left to right. Returns where its head is,
 * or null while that row is waiting or once it has left the screen.
 */
export function streakHead(row: number, t: number, width: number) {
  const delay = ((row * 53) % 10) / 10 * 0.9;
  if (t < delay) return null;
  const head = -80 + (t - delay) * (1100 + ((row * 137) % 600));
  return head - STREAK > width ? null : head;
}

/** Length of a finale streak's tail, in pixels. */
export const STREAK = 240;
