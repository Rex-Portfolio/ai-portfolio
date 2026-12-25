import { useSyncExternalStore } from "react";

/**
 * The site is one system with four broken parts. Each section repairs its own
 * part; the top bar, headline, background and contact section all read from here.
 */
export const parts = [
  { id: "workflow", href: "#top", todo: "Fix the workflow", done: "Workflow fixed" },
  { id: "playbook", href: "#playbook", todo: "Make a call", done: "Call made" },
  { id: "lab", href: "#lab", todo: "Diagnose a business", done: "Business diagnosed" },
  { id: "human", href: "#change", todo: "Win the room", done: "Room won" },
] as const;

export type PartId = (typeof parts)[number]["id"];
type State = Readonly<Record<PartId, number>>;

const initial: State = { workflow: 0, playbook: 0, lab: 0, human: 0 };
let state = initial;
const listeners = new Set<() => void>();
// The finale plays once per visit, even if the visitor breaks the workflow and fixes it again.
let celebrated = false;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Set how repaired a part is, from 0 to 1. Finishing one sends a wave across the page,
 * and finishing the last one announces that the whole system is online.
 */
export function repair(id: PartId, amount = 1) {
  if (state[id] === amount) return;
  state = { ...state, [id]: amount };
  // Lets plain CSS light up each section's node on the main line.
  document.documentElement.dataset.fixed = [
    ...parts.filter((p) => state[p.id] === 1).map((p) => p.id),
    ...(health() === 1 ? ["all"] : []),
  ].join(" ");
  listeners.forEach((l) => l());
  if (amount === 1) window.dispatchEvent(new Event("system-wave"));
  if (!celebrated && health() === 1) {
    celebrated = true;
    window.dispatchEvent(new Event("system-online"));
  }
}

/** 0 = everything broken, 1 = everything working. */
export function health() {
  return parts.reduce((sum, p) => sum + state[p.id], 0) / parts.length;
}

export function useSystem() {
  const current = useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  );
  const isFixed = (id: PartId) => current[id] === 1;
  return { isFixed, fixed: parts.filter((p) => isFixed(p.id)).length, next: parts.find((p) => !isFixed(p.id)) };
}
