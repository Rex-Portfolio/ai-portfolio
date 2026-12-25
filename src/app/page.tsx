import AnimatedSection from "@/components/AnimatedSection";
import Builds from "@/components/Builds";
import LabTabs from "@/components/lab/LabTabs";
import Playbook from "@/components/Playbook";
import SignalGrid from "@/components/SignalGrid";
import SystemMap from "@/components/SystemMap";
import { AllSystemsGo, BrokenWord, SystemReport } from "@/components/SystemStatus";
import TopBar from "@/components/TopBar";
import WinTheRoom from "@/components/WinTheRoom";
import { exploring, outcomes } from "@/lib/content";
import { EMAIL, LINKEDIN_URL, RESUME_URL } from "@/lib/site";

function SectionHead({
  index,
  name,
  title,
  description,
}: {
  index: string;
  name: string;
  title: React.ReactNode;
  description?: string;
}) {
  return (
    <div className="mb-8 grid gap-4 lg:mb-10 lg:gap-6 lg:grid-cols-[14rem_1fr]">
      <p className="label label-lime pt-2">
        {index} / {name}
      </p>
      <div className="max-w-3xl">
        <h2 className="section-title">{title}</h2>
        {description && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{description}</p>}
      </div>
    </div>
  );
}

const contacts = [
  { label: "Email", value: EMAIL, href: `mailto:${EMAIL}`, external: false },
  { label: "LinkedIn", value: "in/rexmondlim", href: LINKEDIN_URL, external: true },
  { label: "Resume", value: "Download PDF", href: RESUME_URL, external: true },
];

export default function Home() {
  return (
    <div id="top" className="min-h-full">
      <SignalGrid />
      <TopBar />
      <AllSystemsGo />

      <main className="relative">
        {/* 01 / The Operator */}
        <section className="relative overflow-clip">
          <div
            className="pointer-events-none absolute -top-40 -left-40 h-[36rem] w-[36rem] rounded-full bg-lime/[0.07] blur-3xl"
            aria-hidden="true"
          />

          <div className="wrap relative grid gap-10 pt-10 pb-12 sm:pt-20 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pt-24 lg:pb-24">
            <div>
              <p className="label label-lime">01 / Rexmond Lim · Singapore</p>
              <h1 className="display mt-6 text-[2.25rem] sm:text-7xl lg:text-[3rem] xl:text-[3.5rem]">
                Every business has a system.
                <span className="mt-2 block text-lime">Not every system <BrokenWord /></span>
              </h1>
              <p className="mt-8 max-w-xl font-display text-xl leading-snug tracking-tight sm:text-2xl">
                I don&apos;t just fix problems. I question why they exist in the first place.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-muted">
                Business transformation and change management, with AI only where it earns its place.
              </p>
              <div className="mt-9 grid grid-cols-2 gap-3 sm:flex sm:items-center">
                <a href="#playbook" className="btn btn-lime col-span-2">
                  See what I&apos;ve fixed <span className="arrow">→</span>
                </a>
                <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  Resume <span className="arrow">↗</span>
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost sm:border-0 sm:px-2 sm:text-sm sm:font-normal sm:text-muted"
                >
                  LinkedIn <span className="arrow">↗</span>
                </a>
              </div>
            </div>

            <SystemMap />
          </div>
        </section>

        {/* Outcomes strip */}
        <AnimatedSection className="outcomes border-t border-line bg-surface">
          <div className="wrap py-8 sm:py-10">
            <p className="label">Measured, not claimed</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4">
              {outcomes.map((o, i) => (
                <div key={o.label} style={{ "--i": i } as React.CSSProperties}>
                  <dt className="label min-h-[2.4em] !text-[0.75rem] leading-tight">{o.label}</dt>
                  <dd className="mt-2">
                    <span className="before relative inline-block font-mono text-xs text-dim">{o.before}</span>
                    <span className="after block font-display text-3xl font-semibold tracking-tight text-lime sm:text-4xl">
                      {o.after}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </AnimatedSection>

        {/* 02 / The Transformation Playbook */}
        <AnimatedSection id="playbook" className="section">
          <div className="wrap">
            <SectionHead
              index="02"
              name="The Playbook"
              title="Six real problems. What would you do?"
              description="Make your call, then see mine. Only three of these needed AI."
            />
            <Playbook />
          </div>
        </AnimatedSection>

        {/* 03 / The Diagnostic Lab */}
        <AnimatedSection id="lab" className="section">
          <div className="wrap">
            <SectionHead
              index="03"
              name="The Diagnostic Lab"
              title={
                <>
                  Don&apos;t take my word for it.
                  <br />
                  <span className="text-lime">Diagnose something.</span>
                </>
              }
              description="Find the real problem, pick your moves, land the change. This is how I work."
            />
            <LabTabs />
          </div>
        </AnimatedSection>

        {/* 04 / The Change: winning the room */}
        <AnimatedSection id="change" className="section">
          <div className="wrap">
            <SectionHead
              index="04"
              name="The Change"
              title={
                <>
                  The system is ready.
                  <br />
                  <span className="text-lime">Now win the room.</span>
                </>
              }
              description="You're replacing a company's spreadsheets with one new system. Four people decide if it sticks. You get five moves."
            />
            <WinTheRoom />
            <div className="mt-12 grid gap-4 lg:grid-cols-[14rem_1fr] lg:gap-6">
              <p className="label label-lime pt-1.5">Why I work this way</p>
              <div className="max-w-3xl">
                <h3 className="font-display text-2xl font-semibold tracking-tight">I learned to build because I had to.</h3>
                <p className="mt-2 leading-relaxed text-muted">
                  Small teams don&apos;t wait for engineering bandwidth. And when you can&apos;t throw money or headcount
                  at a problem, you have to fix the actual problem.
                </p>
              </div>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-muted lg:ml-[15.5rem]">
              <span className="label label-lime mr-3">Exploring</span>
              {exploring.join(" · ")}
            </p>
          </div>
        </AnimatedSection>

        {/* 05 / The Builds */}
        <AnimatedSection id="builds" className="section">
          <div className="wrap">
            <SectionHead
              index="05"
              name="The Builds"
              title={
                <>
                  I don&apos;t just recommend systems.
                  <br />
                  <span className="text-lime">I build them and run them.</span>
                </>
              }
              description="Apps I designed, built and shipped myself, used every day by real people."
            />
            <Builds />
          </div>
        </AnimatedSection>

        {/* Contact */}
        <AnimatedSection id="contact" className="section relative overflow-hidden">
          <div className="wrap relative">
            <p className="label label-lime">06 / Contact</p>
            <h2 className="display mt-6 text-[2rem] sm:text-6xl">
              Got a system that doesn&apos;t work?
              <span className="mt-2 block text-lime">Let&apos;s take it apart.</span>
            </h2>
            <p className="mt-6 max-w-xl text-muted">
              Open to roles in AI and business transformation, in Singapore and the region.
            </p>

            <SystemReport />

            <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
              {contacts.map((c) => (
                <a
                  key={c.label}
                  href={c.href}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center justify-between gap-4 bg-surface px-5 py-5 transition-colors hover:bg-surface-2"
                >
                  <span className="min-w-0">
                    <span className="label block">{c.label}</span>
                    <span className="mt-1 block truncate text-[0.9375rem] transition-colors group-hover:text-lime">
                      {c.value}
                    </span>
                  </span>
                  <span className="arrow text-muted group-hover:text-lime">{c.external ? "↗" : "→"}</span>
                </a>
              ))}
            </div>
          </div>
        </AnimatedSection>
        <div className="spine" aria-hidden="true" />
      </main>

      <footer className="border-t border-line">
        <div className="wrap flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="label label-lime">Business / Technology / Operations</span>
          <span className="label hidden md:inline">Singapore</span>
          <span className="label">© {new Date().getFullYear()} Rexmond Lim</span>
        </div>
      </footer>
    </div>
  );
}
