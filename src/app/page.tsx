import AnimatedSection from "@/components/AnimatedSection";
import Beliefs from "@/components/Beliefs";
import LabTabs from "@/components/lab/LabTabs";
import Playbook from "@/components/Playbook";
import SystemMap from "@/components/SystemMap";
import TopBar from "@/components/TopBar";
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
      <TopBar />

      <main>
        {/* 01 / The Operator */}
        <section className="relative overflow-hidden">
          <div className="grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            className="pointer-events-none absolute -top-40 -left-40 h-[36rem] w-[36rem] rounded-full bg-lime/[0.07] blur-3xl"
            aria-hidden="true"
          />

          <div className="wrap relative grid gap-12 pt-14 pb-16 sm:pt-20 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pt-24 lg:pb-24">
            <div>
              <p className="label label-lime">01 / The Operator · Singapore</p>
              <h1 className="display mt-6 text-[2.75rem] sm:text-7xl lg:text-[4rem] xl:text-[4.75rem]">
                Every business has a system.
                <span className="mt-2 block text-lime">Not every system works.</span>
              </h1>
              <p className="mt-8 max-w-xl font-display text-xl leading-snug tracking-tight sm:text-2xl">
                I don&apos;t just fix problems. I question why they exist in the first place.
              </p>
              <p className="mt-4 max-w-xl leading-relaxed text-muted">
                Business transformation and change management, with AI only where it earns its place.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#playbook" className="btn btn-lime">
                  See what I&apos;ve fixed <span className="arrow">→</span>
                </a>
                <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  Resume <span className="arrow">↗</span>
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 py-3 text-center text-sm text-muted transition-colors hover:text-lime sm:text-left"
                >
                  LinkedIn <span className="arrow">↗</span>
                </a>
              </div>
            </div>

            <SystemMap />
          </div>
        </section>

        {/* Outcomes strip */}
        <section aria-label="Measured outcomes" className="border-t border-line bg-surface">
          <div className="wrap py-8 sm:py-10">
            <p className="label">Measured, not claimed</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-4">
              {outcomes.map((o) => (
                <div key={o.label}>
                  <dt className="label min-h-[2.4em] !text-[0.6875rem] leading-tight">{o.label}</dt>
                  <dd className="mt-2">
                    <span className="block font-mono text-xs text-dim line-through">{o.before}</span>
                    <span className="font-display text-3xl font-semibold tracking-tight text-lime sm:text-4xl">
                      {o.after}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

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

        {/* 04 / The Human Behind the Systems */}
        <AnimatedSection id="human" className="section">
          <div className="wrap">
            <SectionHead
              index="04"
              name="The Human"
              title="I learned to build because I had to."
              description="Small teams don't wait for engineering bandwidth. And when you can't throw money or headcount at a problem, you have to fix the actual problem."
            />
            <Beliefs />
            <p className="mt-8 text-sm leading-relaxed text-muted">
              <span className="label label-lime mr-3">Exploring</span>
              {exploring.join(" · ")}
            </p>
          </div>
        </AnimatedSection>

        {/* Contact */}
        <AnimatedSection id="contact" className="section relative overflow-hidden">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="wrap relative">
            <p className="label label-lime">05 / Contact</p>
            <h2 className="display mt-6 text-[2.5rem] sm:text-6xl xl:text-7xl">
              Got a system that doesn&apos;t work?
              <span className="mt-2 block text-lime">Let&apos;s take it apart.</span>
            </h2>
            <p className="mt-6 max-w-xl text-muted">
              Open to roles in AI and business transformation, in Singapore and the region.
            </p>

            <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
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
