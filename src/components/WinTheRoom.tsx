"use client";

import { useEffect, useRef, useState } from "react";
import Beliefs from "@/components/Beliefs";
import { beliefs } from "@/lib/content";
import { MAX_TRUST, ON_BOARD, type PersonId, ending, people, rounds, trustAfter } from "@/lib/room";
import { revealOnPhone } from "@/lib/scroll";
import { repair } from "@/lib/system";

/** A five-round rollout game: win over four people before the launch means anything. */
export default function WinTheRoom() {
  const [picks, setPicks] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"play" | "beliefs">("play");
  const topRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reactionRef = useRef<HTMLDivElement>(null);

  const trust = trustAfter(picks);
  const finished = step === rounds.length;
  const round = finished ? null : rounds[step];
  const speaker = people.find((p) => p.id === round?.who);
  const pick = picks[step];
  const chosen = round && pick !== undefined ? round.choices[pick] : null;
  const onBoard = people.filter((p) => trust[p.id] >= ON_BOARD).length;
  const best = picks.filter((p, r) => rounds[r].choices[p].best).length;

  // The reaction opens under the choices, which is off screen on a phone. Leave
  // room above it for the four faces, which stay pinned.
  const answered = picks.length;
  useEffect(() => {
    if (answered > 0) revealOnPhone(reactionRef.current, 200);
  }, [answered]);

  function go(next: number) {
    setStep(next);
    if (next === 0) setPicks([]);
    if (next === rounds.length && onBoard >= 3) repair("human");
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
      if ((topRef.current?.getBoundingClientRect().top ?? 0) < 60) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        topRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    });
  }

  const toggle = (
    <button
      type="button"
      className="label inline-flex min-h-11 items-center transition-colors hover:text-lime"
      onClick={() => setMode(mode === "play" ? "beliefs" : "play")}
    >
      {mode === "play" ? "Skip to what I believe →" : "← Back to the room"}
    </button>
  );

  if (mode === "beliefs") {
    return (
      <div>
        <div className="mb-3 flex justify-end">{toggle}</div>
        <Beliefs />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6">
        <p className="label">
          <span className="text-lime">{finished ? "Launched" : (round?.when ?? "")}</span>
          {!finished && ` · ${step + 1} of ${rounds.length}`}
        </p>
        {toggle}
      </div>

      <div ref={topRef} className="panel scroll-mt-20 max-lg:scroll-mt-14 lg:overflow-hidden">
        <ul className="grid grid-cols-4 gap-px border-b border-line bg-[#282a26] max-lg:sticky max-lg:top-14 max-lg:z-10">
          {people.map((p) => {
            const delta = chosen?.effect[p.id];
            const speaking = round?.who === p.id;
            const isIn = trust[p.id] >= ON_BOARD;
            return (
              <li
                key={p.id}
                className={`relative flex flex-col items-center gap-2 px-1.5 py-4 text-center transition-colors duration-300 sm:flex-row sm:gap-4 sm:px-5 sm:text-left ${
                  speaking ? "bg-surface-2" : "bg-surface"
                }`}
              >
                <Face id={p.id} mood={trust[p.id]} />
                <div className="w-full min-w-0">
                  <p className="font-display text-base leading-tight font-semibold tracking-tight">{p.name}</p>
                  <p className="hidden text-xs text-muted sm:block">{p.role}</p>
                  <div
                    className="mt-2 flex gap-0.5 sm:gap-1"
                    role="img"
                    aria-label={`${p.name}'s trust: ${trust[p.id]} of ${MAX_TRUST}`}
                  >
                    {Array.from({ length: MAX_TRUST }, (_, i) => (
                      <span
                        key={i}
                        className={`h-1.5 flex-1 rounded-[1px] transition-colors duration-500 ${
                          i < trust[p.id] ? (isIn ? "bg-lime" : "bg-signal") : "bg-line-strong"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {delta ? (
                  <span
                    key={`${step}-${p.id}`}
                    className={`trust-pop absolute top-2 right-2 rounded-[3px] px-1.5 font-mono text-xs font-semibold text-bg ${
                      delta > 0 ? "bg-lime" : "bg-signal"
                    }`}
                  >
                    {delta > 0 ? `+${delta}` : `−${-delta}`}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>

        {round ? (
          <div key={step} className="fade-swap grid lg:grid-cols-2">
            <div className="border-line px-5 py-6 sm:px-8 sm:py-8 lg:border-r">
              <p className="label">
                <span className="text-ink">{speaker?.name}</span> · {speaker?.role}
              </p>
              <h3
                ref={headingRef}
                tabIndex={-1}
                className="mt-3 font-display text-2xl leading-tight font-semibold tracking-tight outline-none sm:text-3xl"
              >
                &ldquo;{round.quote}&rdquo;
              </h3>
              <p className="mt-3 text-muted">{round.setup}</p>

              <div className="mt-6 grid gap-2" role="group" aria-label="What do you do?">
                {round.choices.map((c, i) => (
                  <button
                    key={c.text}
                    type="button"
                    aria-pressed={pick === i}
                    disabled={pick !== undefined}
                    onClick={() => setPicks((prev) => [...prev, i])}
                    className={`option min-h-12 px-4 py-3 text-[0.9375rem] ${
                      pick !== undefined && pick !== i ? "text-dim" : ""
                    }`}
                  >
                    {c.text}
                  </button>
                ))}
              </div>
            </div>

            <div ref={reactionRef} className={`flex-col px-5 pb-6 sm:px-8 lg:flex lg:py-8 ${chosen ? "flex" : "hidden"}`} aria-live="polite">
              {chosen ? (
                <div className="fade-swap flex flex-1 flex-col">
                  <p className="label">What happens</p>
                  <p className="mt-3 text-lg leading-relaxed">{chosen.reaction}</p>
                  {!chosen.best && (
                    <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
                      <span className="text-ink">I&apos;d have picked:</span>{" "}
                      {round.choices.find((c) => c.best)?.text}
                    </p>
                  )}
                  <div className="mt-6 rounded-md border border-lime/30 bg-lime-soft p-5">
                    <p className="font-mono text-xs font-semibold text-lime uppercase">What I believe, unfiltered</p>
                    <p className="mt-2 font-display text-lg leading-snug font-semibold tracking-tight">
                      {beliefs[round.belief].blunt}
                    </p>
                  </div>
                  <div className="mt-6 lg:mt-auto lg:pt-6">
                    <button type="button" className="btn btn-lime w-full sm:w-auto" onClick={() => go(step + 1)}>
                      {step === rounds.length - 1 ? "See who's still using it" : "Next"} <span className="arrow">→</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="m-auto max-w-[16rem] text-center text-sm text-dim">
                  Every choice changes how people feel. Sometimes not the person you expected.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="fade-swap px-5 py-8 sm:px-8 sm:py-10">
            <p className="label">Three months later</p>
            <h3 ref={headingRef} tabIndex={-1} className="display mt-3 text-4xl outline-none sm:text-6xl">
              {ending(onBoard).title}
            </h3>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{ending(onBoard).line}</p>
            <dl className="mt-7 flex flex-wrap gap-x-12 gap-y-5">
              {[
                ["Actually using it", `${onBoard} of ${people.length}`],
                ["Secret spreadsheets", String(people.length - onBoard)],
                ["Same call as me", `${best} of ${rounds.length}`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="label">{label}</dt>
                  <dd className="mt-1 font-display text-3xl font-semibold tracking-tight text-lime">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="actions mt-8 flex flex-col gap-3 sm:flex-row">
              <button type="button" className="btn btn-lime" onClick={() => go(0)}>
                {onBoard === people.length ? "Play again" : "Try the room again"} <span aria-hidden="true">↺</span>
              </button>
              <a href="#contact" className="btn btn-ghost">
                Got a room like this? <span className="arrow">→</span>
              </a>
            </div>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-dim">Fictional people. You&apos;ve probably met them.</p>
    </div>
  );
}

/** Line-drawn face whose brows, mouth and colour follow the trust level. */
function Face({ id, mood }: { id: PersonId; mood: number }) {
  const m = mood - 2.5; // -2.5 (furious) to 2.5 (delighted)
  // Sam always smiles. The brows give Sam away.
  const mouth = id === "sam" ? 5 : m * 2.6;
  // Worried brows tilt when trust is low, and simply lift when it is high.
  const brow = Math.min(0, m) * 1.1;
  const by = 21.5 - Math.max(0, m) * 0.7;
  return (
    <svg
      viewBox="0 0 48 48"
      className={`face h-12 w-12 shrink-0 transition-colors duration-500 sm:h-14 sm:w-14 ${mood >= ON_BOARD ? "text-lime" : "text-signal"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="24" cy="26" r="15" fill="currentColor" fillOpacity="0.1" />
      {id === "mei" && <path d="M10 20c4-9 24-9 28 0M20 11a4 4 0 1 1 8 0" />}
      {id === "arjun" && <path d="M10 21c1-10 27-10 28 0M13.5 25h8v5h-8zM26.5 25h8v5h-8zM21.5 27h5" />}
      {id === "sam" && <path d="M9 26C8 6 40 6 39 26M7 24h4v8H7zM37 24h4v8h-4z" />}
      {id === "dana" && <path d="M10 21c2-8 10-10 16-9 6 0 11 4 12 9M21 41l3 4 3-4" />}
      <g className="blink" fill="currentColor" stroke="none">
        <circle cx="18" cy="27" r="1.6" />
        <circle cx="30" cy="27" r="1.6" />
      </g>
      <path d={`M14.5 ${by - brow}L20.5 ${by + brow}M33.5 ${by - brow}L27.5 ${by + brow}`} />
      <path d={`M18 ${34 - mouth / 4}Q24 ${34 + mouth} 30 ${34 - mouth / 4}`} />
    </svg>
  );
}
