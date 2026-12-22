"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { builds, sideBuilds, type Shot } from "@/lib/builds";

/** Full-screen view of one screenshot. Closes on Escape, a tap outside, or the button. */
function Viewer({ shot, onClose }: { shot: Shot; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", key);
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
      <button type="button" onClick={onClose} className="btn btn-ghost absolute right-4 top-4">
        Close
      </button>
    </div>
  );
}

function Strip({ shots, open, compact = false }: { shots: Shot[]; open: (s: Shot) => void; compact?: boolean }) {
  return (
    <div className="-mx-5 flex snap-x snap-mandatory items-start gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:thin]">
      {shots.map((s) => {
        const tall = s.h > s.w;
        const width = compact
          ? tall
            ? "w-[38%] sm:w-[30%] lg:w-[38%]"
            : "w-[80%]"
          : tall
            ? "w-[42%] sm:w-[31%]"
            : "w-[88%]";
        return (
          <button
            key={s.src}
            type="button"
            onClick={() => open(s)}
            aria-label={`Enlarge: ${s.alt}`}
            className={`group relative shrink-0 snap-start overflow-hidden rounded-md border border-line bg-surface-2 transition-colors hover:border-lime/60 ${width}`}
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

const hint = (n: number) => `${n} screens. Swipe for more, tap one to enlarge.`;

export default function Builds() {
  const [shown, setShown] = useState<Shot | null>(null);
  const close = useCallback(() => setShown(null), []);

  return (
    <>
      <div className="grid gap-5">
        {builds.map((b) => (
          <article key={b.name} className="panel grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
            <div className="min-w-0">
              <p className="label">{b.kind}</p>
              <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">{b.name}</h3>
              <p className="mt-2 inline-flex items-center gap-2 font-mono text-xs text-lime">
                <span className="size-1.5 rounded-full bg-lime" aria-hidden="true" />
                {b.status}
              </p>
              <p className="mt-5 border-l-2 border-line pl-4 leading-relaxed text-muted">{b.problem}</p>
              <ul className="mt-5 grid gap-2.5">
                {b.does.map((d) => (
                  <li key={d} className="flex gap-3 leading-relaxed">
                    <span className="mt-[0.6rem] h-px w-3 shrink-0 bg-lime" aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>
              <p className="mt-5 font-mono text-xs leading-relaxed text-muted">{b.stack.join(" · ")}</p>
            </div>
            <div className="min-w-0 self-center">
              <Strip shots={b.shots} open={setShown} />
              <p className="mt-2 font-mono text-[0.6875rem] text-muted">{hint(b.shots.length)}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14">
        <p className="label label-lime">For fun</p>
        <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight">Games</h3>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {sideBuilds.map((g) => (
            <article key={g.name} className="panel flex min-w-0 flex-col gap-5 p-5">
              <div>
                <p className="label">{g.kind}</p>
                <h4 className="mt-2 font-display text-lg font-semibold tracking-tight">{g.name}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted">{g.line}</p>
                <p className="mt-3 font-mono text-[0.6875rem] text-muted">{g.stack}</p>
              </div>
              <div className="mt-auto min-w-0">
                <Strip shots={g.shots} open={setShown} compact />
                <p className="mt-2 font-mono text-[0.6875rem] text-muted">{hint(g.shots.length)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <p className="mt-8 text-sm text-muted">
        Every screenshot here uses made-up people and numbers. The real data stays private.
      </p>

      {shown && <Viewer shot={shown} onClose={close} />}
    </>
  );
}
