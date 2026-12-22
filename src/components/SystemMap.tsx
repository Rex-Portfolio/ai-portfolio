"use client";

import { useState } from "react";
import { repair } from "@/lib/system";

type Step = { name: string; flag?: string; fix?: string };

// A real underwriting workflow. Steps with a `fix` are the ones that were removed or automated.
const steps: Step[] = [
  { name: "Application received" },
  { name: "Manual document check", flag: "manual", fix: "Singpass / MyInfo verified data" },
  { name: "Re-key into spreadsheet", flag: "re-keyed", fix: "Gone. Nothing left to re-key" },
  { name: "Credit assessment", flag: "manual", fix: "Automated scoring engine" },
  { name: "Manager sign-off", flag: "queue", fix: "Gone. No more queue" },
  { name: "Decision" },
];
const broken = steps.flatMap((s, i) => (s.fix ? [i] : []));

/** Hero panel: visitors fix a real workflow, one red step at a time. */
export default function SystemMap() {
  const [fixed, setFixed] = useState<number[]>([]);
  const left = broken.length - fixed.length;
  const done = left === 0;

  // The workflow is one part of the site itself: fixing it repairs the headline too.
  function update(next: number[]) {
    setFixed(next);
    repair("workflow", next.length / broken.length);
  }

  return (
    <div className="panel relative overflow-hidden bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2">
        <span className="label">Loan underwriting</span>
        <button
          type="button"
          className="label label-lime -my-1 -mr-2 inline-flex min-h-11 items-center px-2"
          onClick={() => update(done ? [] : broken)}
        >
          {done ? "Break it again ↺" : "Fix it all"}
        </button>
      </div>

      <div className="px-5 pt-4 pb-3">
        <p className="font-display text-lg font-medium tracking-tight">
          {done ? "Fixed. Now get people to trust it." : "This system is slow. Tap the red steps."}
        </p>
        <ol className="mt-3">
          {steps.map((step, i) => {
            const isFixed = fixed.includes(i);
            const good = done || isFixed;
            const row = (
              <>
                <span
                  className={`relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono text-[0.75rem] transition-colors duration-300 ${
                    good
                      ? "border-lime bg-[#272b18] text-lime"
                      : step.fix
                        ? "border-signal/60 bg-[#331a16] text-signal"
                        : "border-line-strong bg-surface-2 text-muted"
                  }`}
                >
                  {isFixed ? "✓" : i + 1}
                </span>
                <span key={String(isFixed)} className={`flex-1 text-left text-sm ${isFixed ? "fade-swap text-lime" : ""}`}>
                  {isFixed ? step.fix : step.name}
                </span>
                {step.flag && !isFixed && (
                  <span className="rounded-[3px] border border-signal/40 px-1.5 py-0.5 font-mono text-[0.75rem] uppercase tracking-wider text-signal">
                    {step.flag}
                  </span>
                )}
              </>
            );
            return (
              <li key={step.name} className="relative">
                {i < steps.length - 1 && (
                  <span
                    className={`absolute top-1/2 left-[0.6875rem] h-full w-px transition-colors duration-300 ${good ? "bg-lime/50" : "bg-line-strong"}`}
                    aria-hidden="true"
                  />
                )}
                {step.fix ? (
                  <button
                    type="button"
                    aria-pressed={isFixed}
                    aria-label={isFixed ? `Fixed: ${step.fix}` : `Fix: ${step.name}`}
                    onClick={() => update(isFixed ? fixed.filter((n) => n !== i) : [...fixed, i])}
                    className="group flex min-h-11 w-full items-center gap-3 rounded-[4px] transition-colors hover:bg-surface-2"
                  >
                    {row}
                  </button>
                ) : (
                  <div className="flex min-h-11 items-center gap-3">{row}</div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid min-h-[6.5rem] grid-cols-[1fr_auto] border-t border-line" aria-live="polite">
        <div className="px-5 py-3.5">
          <p className="label">Time per application</p>
          <p
            key={String(done)}
            className={`fade-swap font-display text-2xl font-semibold tracking-tight ${done ? "text-lime" : "text-signal"}`}
          >
            {done ? "Under 2 mins" : "Half a day"}
          </p>
          <p className="text-xs text-muted">
            {done ? "A real result, from half a day." : fixed.length ? "One slow step still holds up the rest." : "Before I got to it."}
          </p>
        </div>
        <div className="border-l border-line px-5 py-3.5">
          <p className="label">To fix</p>
          <p className="font-display text-2xl font-semibold tracking-tight">{left}</p>
        </div>
      </div>
    </div>
  );
}
