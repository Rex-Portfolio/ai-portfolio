"use client";

import { useState } from "react";
import { RepairNote, StatusMeter } from "@/components/SystemStatus";

const links = [
  { href: "#playbook", label: "Playbook" },
  { href: "#lab", label: "Lab" },
  { href: "#human", label: "Human" },
  { href: "#builds", label: "Builds" },
  { href: "#contact", label: "Contact" },
];

export default function TopBar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="wrap flex h-14 items-center justify-between gap-4">
        <a href="#top" className="flex min-h-11 items-center gap-2.5 whitespace-nowrap font-mono text-xs font-semibold tracking-[0.14em] text-lime">
          <span className="grid h-4 w-4 place-items-center border border-lime" aria-hidden="true">
            <span className="h-1.5 w-1.5 bg-lime" />
          </span>
          <span>
            REXMOND<span className="max-[359px]:hidden"> / SYSTEMS</span>
          </span>
        </a>

        <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted transition-colors duration-150 hover:text-lime"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-6 md:ml-0">
          <span className="hidden items-center gap-2 lg:flex">
            <span className="dot-live" aria-hidden="true" />
            <span className="label text-ink">Open to roles</span>
          </span>
          <StatusMeter />
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="-mr-2 flex h-11 items-center gap-2 px-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted md:hidden"
        >
          {open ? "Close" : "Menu"}
          <span className="flex w-4 flex-col gap-[3px]" aria-hidden="true">
            <span className={`h-px bg-current transition-transform ${open ? "translate-y-[2px] rotate-45" : ""}`} />
            <span className={`h-px bg-current transition-transform ${open ? "-translate-y-[2px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>

      {!open && <RepairNote />}

      {open && (
        <nav id="mobile-menu" aria-label="Sections" className="border-t border-line md:hidden">
          <ul className="wrap divide-y divide-line">
            {links.map((link, i) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-3.5 font-display text-lg font-semibold tracking-tight"
                >
                  {link.label}
                  <span className="font-mono text-xs text-dim">{String(i + 2).padStart(2, "0")}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="wrap flex items-center justify-between border-t border-line py-3">
            <span className="flex items-center gap-2">
              <span className="dot-live" aria-hidden="true" />
              <span className="label text-ink">Open to roles</span>
            </span>
          </div>
        </nav>
      )}
    </header>
  );
}
