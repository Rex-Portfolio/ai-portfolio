"use client";

import { Fragment, useRef, useState } from "react";
import { type CaseStudy, caseStudies } from "@/lib/content";
import { revealOnPhone } from "@/lib/scroll";
import { repair } from "@/lib/system";

type Answers = Record<string, number>;

/**
 * Six real problems. The visitor makes the call first, then sees Rex's call,
 * the reasoning and the result. "Just read" skips the questions.
 */
export default function Playbook() {
  const [activeId, setActiveId] = useState(caseStudies[0].id);
  const [answers, setAnswers] = useState<Answers>({});
  const [reading, setReading] = useState(false);

  const index = Math.max(0, caseStudies.findIndex((c) => c.id === activeId));
  const active = caseStudies[index];
  const answered = Object.keys(answers).length;
  const matched = caseStudies.filter((c) => c.call.options[answers[c.id]]?.mine).length;
  const done = answered === caseStudies.length;

  function next() {
    const rest = [...caseStudies.slice(index + 1), ...caseStudies.slice(0, index)];
    const target = (reading ? null : rest.find((c) => !(c.id in answers))) ?? rest[0];
    setActiveId(target.id);
    // On phones the open case sits in the list, so bring the next one into view.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const button = document.getElementById(`pick-${target.id}`);
        button?.focus({ preventScroll: true });
        button?.scrollIntoView({
          behavior: smooth ? "smooth" : "auto",
          block: window.innerWidth < 1024 ? "start" : "nearest",
        });
      }),
    );
  }

  const body = (
    <CaseBody
      key={active.id}
      study={active}
      answer={answers[active.id]}
      reading={reading}
      onAnswer={(i) => {
        setAnswers((prev) => ({ ...prev, [active.id]: i }));
        repair("playbook");
      }}
      onNext={next}
    />
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p className="label" aria-live="polite">
          {reading ? (
            "Reading mode"
          ) : answered === 0 ? (
            "Pick a problem"
          ) : (
            <>
              <span className="text-lime">Same call on {matched}</span> of {answered}
            </>
          )}
        </p>
        <button
          type="button"
          className="label inline-flex min-h-11 items-center transition-colors hover:text-lime"
          onClick={() => setReading(!reading)}
        >
          {reading ? "← Let me make the calls" : "In a hurry? Just show me →"}
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        <div className="flex flex-col gap-2">
          {caseStudies.map((c, i) => {
            const open = c.id === activeId;
            const picked = c.call.options[answers[c.id]];
            return (
              <Fragment key={c.id}>
                <button
                  id={`pick-${c.id}`}
                  type="button"
                  aria-expanded={open}
                  onClick={() => setActiveId(c.id)}
                  className="option group flex scroll-mt-20 items-center gap-4 px-4 py-3.5"
                >
                  <span className={`font-mono text-xs group-aria-expanded:text-lime w-4 ${picked?.mine ? "text-lime" : "text-dim"}`}>
                    {picked ? (
                      <>
                        <span aria-hidden="true">{picked.mine ? "✓" : "≠"}</span>
                        <span className="sr-only">{picked.mine ? "Same call" : "Different call"}</span>
                      </>
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium leading-snug">{c.title}</span>
                    <span className="label mt-0.5 block !text-[0.6875rem]">{c.tag}</span>
                  </span>
                  <span className="font-display text-base font-semibold tracking-tight text-muted group-aria-expanded:text-lime sm:text-lg">
                    {c.metric.value}
                  </span>
                </button>
                {open && <article className="panel overflow-hidden lg:hidden">{body}</article>}
              </Fragment>
            );
          })}
        </div>

        <article className="panel hidden flex-col overflow-hidden lg:flex">{body}</article>
      </div>

      {done && !reading && (
        <div className="fade-swap mt-5 flex flex-col gap-5 rounded-md border border-lime/30 bg-lime-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-display text-3xl font-semibold tracking-tight">
              Same call on {matched} of {caseStudies.length}.
            </p>
            <p className="mt-1 font-medium">
              {matched >= 5
                ? "We think alike. We should probably talk."
                : matched >= 3
                  ? "Close enough to agree, different enough to be useful."
                  : "You see it differently. That would be a good conversation."}
            </p>
          </div>
          <a href="#contact" className="btn btn-lime shrink-0">
            Compare notes <span className="arrow">→</span>
          </a>
        </div>
      )}
    </div>
  );
}

function CaseBody({
  study,
  answer,
  reading,
  onAnswer,
  onNext,
}: {
  study: CaseStudy;
  answer: number | undefined;
  reading: boolean;
  onAnswer: (i: number) => void;
  onNext: () => void;
}) {
  const { call } = study;
  const questionRef = useRef<HTMLDivElement>(null);
  const picked = answer === undefined ? null : call.options[answer];
  const mine = call.options.find((o) => o.mine) ?? call.options[0];
  const revealed = reading || picked !== null;

  return (
    <div className="fade-swap flex flex-1 flex-col">
      <div className="border-b border-line px-5 py-5 sm:px-8 sm:py-6">
        <p className="label label-lime">The problem</p>
        <h3 className="mt-2 font-display text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
          {study.problem}
        </h3>
      </div>

      {!reading && (
        <div ref={questionRef} className="px-5 py-5 sm:px-8 sm:py-6">
          <p className="font-medium">{call.question}</p>
          <div className="mt-3 grid gap-2" role="group" aria-label={call.question}>
            {call.options.map((o, i) => (
              <button
                key={o.text}
                type="button"
                aria-pressed={answer === i}
                onClick={() => {
                  onAnswer(i);
                  revealOnPhone(questionRef.current);
                }}
                className={`option flex min-h-12 items-center gap-3.5 px-4 py-3 text-[0.9375rem] ${
                  picked && answer !== i ? "text-muted" : ""
                }`}
              >
                <span className="font-mono text-xs text-dim">{"ABC"[i]}</span>
                <span className="flex-1">{o.text}</span>
                {picked && o.mine && <span className="label label-lime shrink-0">My call</span>}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {picked && (
              <div key={answer} className="fade-swap mt-4 border-l-2 border-lime pl-4 text-[0.9375rem] leading-relaxed">
                <p>
                  <strong className="font-semibold text-lime">{picked.mine ? "Same call. " : "Tempting. "}</strong>
                  {picked.why}
                </p>
                {!picked.mine && (
                  <p className="mt-2 text-muted">
                    <span className="text-ink">Why I chose {"ABC"[call.options.indexOf(mine)]}:</span> {mine.why}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {revealed && (
        <div className="fade-swap flex flex-1 flex-col">
          <dl className={`flex-1 divide-y divide-line ${reading ? "" : "border-t border-line"}`}>
            {reading && <Row term="My call">{`${mine.text}. ${mine.why}`}</Row>}
            <Row term="What I did">{study.build}</Row>
            <Row term="Getting people on board">{study.landed}</Row>
            <Row term="AI?">{study.ai}</Row>
            <Row term="Stack">
              <span className="font-mono text-xs leading-relaxed text-muted">{study.stack.join(" · ")}</span>
            </Row>
          </dl>

          <div className="border-t border-line bg-lime-soft px-5 py-5 sm:px-8 sm:py-6">
            <div className="grid gap-3 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8">
              <div>
                <p className="font-display text-4xl font-semibold tracking-tight text-lime">{study.metric.value}</p>
                <p className="label">{study.metric.label}</p>
              </div>
              <p className="text-[0.9375rem] font-medium leading-relaxed">{study.result}</p>
            </div>
          </div>
          <div className="flex flex-col gap-4 border-t border-line px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="font-display text-lg leading-snug tracking-tight">{study.principle}</p>
            <button type="button" className="btn btn-ghost shrink-0" onClick={onNext}>
              Next problem <span className="arrow">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-5 py-3.5 sm:grid-cols-[8rem_1fr] sm:gap-6 sm:px-8 sm:py-4">
      <dt className="label pt-0.5">{term}</dt>
      <dd className="text-[0.9375rem] leading-relaxed">{children}</dd>
    </div>
  );
}
