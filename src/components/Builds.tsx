"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { builds, games, type Build, type Shot } from "@/lib/builds";

/** A screenshot, or a clip: then `src` is its still picture and `video` the clip itself. */
type Item = Shot & { video?: string };

/**
 * Full-screen view of a project's clip and screenshots, one at a time.
 * Move with the buttons, the arrow keys or a swipe. Closes on Escape, a tap outside, or the button.
 */
function Viewer({
  shots,
  index,
  onStep,
  onClose,
}: {
  shots: Item[];
  index: number;
  onStep: (by: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const shot = shots[index];
  const wide = shot.w > shot.h;
  // "Hubbub: the big screen as players join" reads as "The big screen as players join".
  const caption = shot.alt.replace(/^[^:]+: /, "").replace(/^./, (c) => c.toUpperCase());

  useEffect(() => {
    // Keyboard users land on Close, and go back to the thumbnail they came from.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButton.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
      // Tab stays inside the viewer.
      if (e.key === "Tab") {
        const stops = [...(dialog.current?.querySelectorAll<HTMLElement>("button, video") ?? [])];
        if (!stops.length) return;
        e.preventDefault();
        const at = stops.indexOf(document.activeElement as HTMLElement);
        stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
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
  }, [onClose, onStep]);

  // A sideways swipe moves to the next or previous screenshot.
  function onTouchEnd(e: React.TouchEvent) {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) onStep(dx < 0 ? 1 : -1);
  }

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={shot.alt}
      onClick={onClose}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={onTouchEnd}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-black/90 p-4 backdrop-blur-sm"
    >
      {shot.video ? (
        <video
          key={shot.video}
          src={shot.video}
          poster={shot.src}
          width={shot.w}
          height={shot.h}
          aria-label={shot.alt}
          controls
          autoPlay
          loop
          muted
          playsInline
          data-wide={wide}
          onClick={(e) => e.stopPropagation()}
          className="viewer-shot fade-swap rounded-md border border-line bg-black"
          style={{ "--ratio": shot.w / shot.h, "--w": shot.w } as React.CSSProperties}
        />
      ) : (
        <Image
          key={shot.src}
          src={shot.src}
          alt={shot.alt}
          width={shot.w}
          height={shot.h}
          sizes={wide ? "(max-width: 639px) 160vw, min(100vw, 1280px)" : "(max-width: 639px) 100vw, 480px"}
          data-wide={wide}
          onClick={(e) => e.stopPropagation()}
          className="viewer-shot fade-swap rounded-md border border-line"
          style={{ "--ratio": shot.w / shot.h, "--w": shot.w } as React.CSSProperties}
        />
      )}

      <p className="absolute top-4 left-4 flex min-h-12 items-center font-mono text-xs text-muted" aria-live="polite">
        {index + 1} / {shots.length}
      </p>
      <button ref={closeButton} type="button" onClick={onClose} className="btn btn-ghost absolute top-4 right-4 bg-bg/70">
        Close
      </button>

      <div
        className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" onClick={() => onStep(-1)} aria-label="Previous" className="btn btn-ghost bg-bg/70 px-4">
          <span aria-hidden="true">←</span>
        </button>
        <p className="viewer-caption min-w-0 text-center text-sm leading-snug text-muted">
          {caption}
          {wide && <span className="viewer-turn mt-1 font-mono text-xs">Turn your phone to read it.</span>}
        </p>
        <button type="button" onClick={() => onStep(1)} aria-label="Next" className="btn btn-ghost bg-bg/70 px-4">
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  );
}

/**
 * The clip, playing quietly in the row of screenshots. It loads and plays only while it is on screen,
 * and stays a still picture for people who asked for less motion or less data.
 */
function ClipTile({ item, paused }: { item: Item; paused: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [onScreen, setOnScreen] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.6 });
    watch.observe(v);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const sync = () => {
      if (onScreen && !paused && !document.hidden) v.play().catch(() => {});
      else v.pause();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [onScreen, paused]);

  return (
    <>
      <video
        ref={video}
        src={item.video}
        poster={item.src}
        width={item.w}
        height={item.h}
        loop
        muted
        playsInline
        preload="none"
        tabIndex={-1}
        aria-hidden="true"
        className="h-auto w-full"
      />
      <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-[4px] bg-bg/85 px-2 py-1 font-mono text-[0.7rem] text-lime">
        <span aria-hidden="true" className="size-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-lime" />
        Clip
      </span>
    </>
  );
}

function Strip({ shots, open, paused }: { shots: Item[]; open: (index: number) => void; paused: boolean }) {
  return (
    <div className="-mx-5 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:thin]">
      {shots.map((s, i) => {
        const tall = s.h > s.w;
        return (
          <button
            key={s.src}
            type="button"
            onClick={() => open(i)}
            aria-label={`${s.video ? "Play the clip" : "Enlarge"}: ${s.alt}`}
            className={`group relative shrink-0 snap-start overflow-hidden rounded-md border border-line bg-surface-2 transition-colors hover:border-lime/60 ${
              tall ? "w-[42%] sm:w-[31%]" : "w-[88%]"
            }`}
          >
            {s.video ? (
              <ClipTile item={s} paused={paused} />
            ) : (
              <Image
                src={s.src}
                alt={s.alt}
                width={s.w}
                height={s.h}
                sizes={tall ? "(min-width: 1024px) 200px, 42vw" : "(min-width: 1024px) 560px, 88vw"}
                className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]"
              />
            )}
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
  // The clip comes first, then the screenshots.
  const items = useMemo<Item[]>(() => {
    const c = current.clip;
    return c ? [{ src: c.poster, alt: c.alt, w: c.w, h: c.h, video: c.src }, ...current.shots] : current.shots;
  }, [current]);
  // Which of the current project's clip and screenshots is enlarged, if any.
  const [shown, setShown] = useState<number | null>(null);
  const close = useCallback(() => setShown(null), []);
  const count = items.length;
  const step = useCallback(
    (by: number) => setShown((i) => (i === null ? i : (i + by + count) % count)),
    [count],
  );
  const tabs = useRef<HTMLDivElement>(null);

  // Arrow keys move between tabs, as people expect from a tab list.
  function onKeyDown(e: React.KeyboardEvent) {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    const next = all[(all.indexOf(current) + by + all.length) % all.length];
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
          <Strip shots={items} open={setShown} paused={shown !== null} />
          <p className="mt-2 font-mono text-[0.75rem] text-muted">
            {current.clip ? "A short clip and " : ""}
            {current.shots.length} screens. Swipe for more, tap one to enlarge.
          </p>
        </div>
      </article>

      <p className="mt-6 text-sm text-muted">
        Every clip and screenshot here uses made-up people and numbers. The real data stays private.
      </p>

      {/* Drawn on the page itself, so a section that is still sliding in cannot shift it. */}
      {shown !== null &&
        createPortal(<Viewer shots={items} index={shown} onStep={step} onClose={close} />, document.body)}
    </>
  );
}
