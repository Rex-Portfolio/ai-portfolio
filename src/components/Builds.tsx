"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { builds, games, type Build, type Shot } from "@/lib/builds";

/** Full-screen view of one screenshot. Closes on Escape, a tap outside, or the button. */
function Viewer({ shot, onClose }: { shot: Shot; onClose: () => void }) {
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Keyboard users land on Close, and go back to the thumbnail they came from.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButton.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Close is the only control, so Tab stays on it.
      if (e.key === "Tab") {
        e.preventDefault();
        closeButton.current?.focus();
      }
    };
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", key);
      opener?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={shot.alt}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
    >
      <Image
        src={shot.src}
        alt={shot.alt}
        width={shot.w}
        height={shot.h}
        sizes="100vw"
        className="max-h-[88vh] w-auto rounded-md border border-line object-contain"
        style={{ maxWidth: "min(100%, 1280px)" }}
      />
      <button ref={closeButton} type="button" onClick={onClose} className="btn btn-ghost absolute right-4 top-4">
        Close
      </button>
    </div>
  );
}

function Strip({ shots, open }: { shots: Shot[]; open: (s: Shot) => void }) {
  return (
    <div className="-mx-5 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:thin]">
      {shots.map((s) => {
        const tall = s.h > s.w;
        return (
          <button
            key={s.src}
            type="button"
            onClick={() => open(s)}
            aria-label={`Enlarge: ${s.alt}`}
            className={`group relative shrink-0 snap-start overflow-hidden rounded-md border border-line bg-surface-2 transition-colors hover:border-lime/60 ${
              tall ? "w-[42%] sm:w-[31%]" : "w-[88%]"
            }`}
          >
            <Image
              src={s.src}
              alt={s.alt}
              width={s.w}
              height={s.h}
              sizes={tall ? "(min-width: 1024px) 200px, 42vw" : "(min-width: 1024px) 560px, 88vw"}
              className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </button>
        );
      })}
    </div>
  );
}

const groups = [
  { label: "Apps in use", items: builds },
  { label: "Games, for fun", items: games },
];
const all = [...builds, ...games];

/** One project on screen at a time, picked from a row of tabs. */
export default function Builds() {
  const [current, setCurrent] = useState<Build>(builds[0]);
  const [shown, setShown] = useState<Shot | null>(null);
  const close = useCallback(() => setShown(null), []);
  const tabs = useRef<HTMLDivElement>(null);

  // Arrow keys move between tabs, as people expect from a tab list.
  function onKeyDown(e: React.KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = all[(all.indexOf(current) + step + all.length) % all.length];
    setCurrent(next);
    tabs.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.name}"]`)?.focus();
  }

  return (
    <>
      <div
        ref={tabs}
        role="tablist"
        aria-label="Projects"
        onKeyDown={onKeyDown}
        className="mb-5 grid gap-4 sm:flex sm:flex-wrap sm:items-end sm:gap-6"
      >
        {groups.map((g) => (
          <div key={g.label}>
            <p className="label mb-2">{g.label}</p>
            <div className="grid grid-cols-3 gap-1 rounded-md border border-line p-1.5 sm:inline-grid">
              {g.items.map((b) => (
                <button
                  key={b.name}
                  type="button"
                  role="tab"
                  data-tab={b.name}
                  id={`build-tab-${b.tab}`}
                  aria-selected={current === b}
                  aria-controls="build-panel"
                  tabIndex={current === b ? 0 : -1}
                  onClick={() => setCurrent(b)}
                  className="min-h-11 rounded-[4px] px-3 text-sm font-medium whitespace-nowrap text-muted transition-colors duration-200 hover:text-ink aria-selected:bg-lime aria-selected:text-bg sm:px-5"
                >
                  {b.tab}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <article
        key={current.name}
        id="build-panel"
        role="tabpanel"
        aria-labelledby={`build-tab-${current.tab}`}
        className="panel fade-swap grid gap-6 p-5 sm:p-7 lg:min-h-[31rem] lg:grid-cols-[1fr_1.15fr] lg:gap-10"
      >
        <div className="min-w-0">
          <p className="label">{current.kind}</p>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">{current.name}</h3>
          {current.status && (
            <p className="mt-2 inline-flex items-center gap-2 font-mono text-xs text-lime">
              <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
              {current.status}
            </p>
          )}
          {current.problem && (
            <p className="mt-5 border-l-2 border-line pl-4 leading-relaxed text-muted">{current.problem}</p>
          )}
          {current.line && <p className="mt-5 leading-relaxed text-muted">{current.line}</p>}
          {current.does && (
            <ul className="mt-5 grid gap-2.5">
              {current.does.map((d) => (
                <li key={d} className="flex gap-3 leading-relaxed">
                  <span className="mt-[0.6rem] h-px w-3 shrink-0 bg-lime" aria-hidden="true" />
                  {d}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 font-mono text-xs leading-relaxed text-muted">{current.stack.join(" · ")}</p>
        </div>
        <div className="min-w-0 self-center">
          <Strip shots={current.shots} open={setShown} />
          <p className="mt-2 font-mono text-[0.6875rem] text-muted">
            {current.shots.length} screens. Swipe for more, tap one to enlarge.
          </p>
        </div>
      </article>

      <p className="mt-6 text-sm text-muted">
        Every screenshot here uses made-up people and numbers. The real data stays private.
      </p>

      {shown && <Viewer shot={shown} onClose={close} />}
    </>
  );
}
