"use client";

import { useEffect, useRef, useState } from "react";
import { parts, useSystem } from "@/lib/system";

/** Top bar: how much of this site the visitor has fixed. Links to the next broken part. */
export function StatusMeter() {
  const { isFixed, fixed, next } = useSystem();
  return (
    <a
      href={next?.href ?? "#contact"}
      className="group flex min-h-11 items-center gap-2.5"
      aria-label={`This site: ${fixed} of ${parts.length} parts fixed. ${next ? `Next: ${next.todo}` : "Go to contact"}`}
    >
      <span className="label hidden transition-colors group-hover:text-lime lg:inline">
        {next ? "This site" : "All systems go"}
      </span>
      <span className="flex gap-[3px]" aria-hidden="true">
        {parts.map((p) => (
          <span
            key={`${p.id}-${isFixed(p.id)}`}
            className={`h-2.5 w-2.5 border transition-colors duration-500 ${
              isFixed(p.id) ? "cell-fixed border-lime bg-lime" : "border-signal/70 bg-signal-soft"
            }`}
          />
        ))}
      </span>
      <span className="label hidden tabular-nums !text-ink sm:inline" aria-hidden="true">
        {fixed}/{parts.length} fixed
      </span>
    </a>
  );
}

/** Phones: the headline is off screen when the workflow gets fixed, so say what just changed. */
export function RepairNote() {
  const { fixed, next } = useSystem();
  const [note, setNote] = useState<string | null>(null);
  const previous = useRef(0);

  useEffect(() => {
    const gained = fixed > previous.current;
    previous.current = fixed;
    if (!gained) return;
    const show = window.setTimeout(
      () => setNote(next ? `${fixed} of ${parts.length} fixed. Next: ${next.todo.toLowerCase()}` : "All systems go. You fixed it."),
      0,
    );
    const hide = window.setTimeout(() => setNote(null), 3200);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [fixed, next]);

  if (!note) return null;
  return (
    <p
      role="status"
      className="fade-swap absolute inset-x-0 top-full bg-lime px-4 py-2 text-center text-sm font-semibold text-bg lg:hidden"
    >
      {note}
    </p>
  );
}

/** The last word of the headline has a loose letter until the hero workflow is fixed. */
export function BrokenWord() {
  const { isFixed } = useSystem();
  return (
    <span className="inline-block">
      wor<span className={`loose ${isFixed("workflow") ? "is-fixed" : ""}`}>k</span>s.
    </span>
  );
}

/** Contact section: what the visitor fixed on the way down, and what is left. */
export function SystemReport() {
  const { isFixed, fixed, next } = useSystem();
  return (
    <div className="mt-10">
      <p className="font-display text-lg font-medium tracking-tight" aria-live="polite">
        {!next
          ? "You fixed this whole system. Yours could be next."
          : fixed === 0
            ? "This site arrived broken, on purpose. Four parts still need fixing."
            : `You've fixed ${fixed} of ${parts.length} parts of this site.`}
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {parts.map((p) => {
          const done = isFixed(p.id);
          return (
            <li key={p.id}>
              <a
                href={p.href}
                className={`inline-flex min-h-11 items-center gap-2 rounded-[4px] border px-3.5 text-sm transition-colors duration-300 ${
                  done
                    ? "border-lime/50 bg-[#1f2317] text-lime"
                    : "border-line-strong bg-surface text-muted hover:border-signal hover:text-ink"
                }`}
              >
                <span aria-hidden="true">{done ? "✓" : "×"}</span>
                {done ? p.done : p.todo}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
