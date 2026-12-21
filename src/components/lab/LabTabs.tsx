"use client";

import { useState } from "react";
import DiagnosticForm from "@/components/DiagnosticForm";
import FixThisBusiness from "@/components/lab/FixThisBusiness";

const tabs = [
  { id: "simulation", label: "Fix a fictional business" },
  { id: "own", label: "Diagnose your own problem" },
] as const;

type TabId = (typeof tabs)[number]["id"];

/** One Lab, two ways in. Both stay mounted so switching keeps progress. */
export default function LabTabs() {
  const [tab, setTab] = useState<TabId>("simulation");

  return (
    <div>
      <div className="mb-5 grid gap-1 rounded-md border border-line p-1.5 sm:inline-grid sm:grid-cols-2" role="group" aria-label="Choose a tool">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className="min-h-11 rounded-[4px] px-5 text-sm font-medium text-muted transition-colors duration-200 hover:text-ink aria-pressed:bg-lime aria-pressed:text-bg"
          >
            {t.label}
          </button>
        ))}
      </div>

      <div hidden={tab !== "simulation"}>
        <FixThisBusiness />
      </div>
      <div hidden={tab !== "own"}>
        <DiagnosticForm />
      </div>
    </div>
  );
}
