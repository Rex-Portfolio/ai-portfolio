// Site copy and portfolio data. Figures here are real outcomes from past work;
// the Diagnostic Lab's fictional company lives in `src/lib/lab/scenarios/`.

export const outcomes = [
  { label: "Credit underwriting", before: "Half a day", after: "2 mins" },
  { label: "Customer onboarding", before: "Half a day", after: "90 secs" },
  { label: "Support cost", before: "Baseline", after: "−96%" },
  { label: "Group reporting", before: "1 week", after: "10 mins" },
];

export type CaseStudy = {
  id: string;
  title: string;
  tag: string;
  problem: string;
  build: string;
  stack: string[];
  result: string;
  /** How people adopted the change. */
  landed: string;
  /** True until Rex has confirmed the "landed" wording; shows a DRAFT tag. */
  landedDraft?: boolean;
  metric: { value: string; label: string };
  /** Where AI was used, or that it wasn't needed. */
  ai: string;
  /** The decision a visitor makes before seeing what Rex did. */
  call: { question: string; options: CallOption[] };
  principle: string;
};

export type CallOption = { text: string; why: string; mine?: boolean };

export const caseStudies: CaseStudy[] = [
  {
    id: "chopnow",
    title: "ChopNow platform",
    tag: "Full stack build",
    problem:
      "A live BNPL (buy now, pay later) platform had no portals, and onboarding a customer took half a day.",
    build:
      "Built the admin, merchant and customer portals from scratch, with Singpass/MyInfo filling in verified customer data.",
    stack: ["React.js", "Vercel", "AWS", "NeonDB", "Singpass/MyInfo API", "DBS RAPID API"],
    result:
      "Down from half a day. Merchant setup went from 4 hours to under 30 minutes.",
    landed: "Onboarded merchants in small batches and fixed what they raised before scaling.",
    metric: { value: "90s", label: "customer onboarding" },
    ai: "Not needed",
    call: {
      question: "Merchants are waiting. What comes first?",
      options: [
        { text: "Hire more people to onboard faster", why: "Same slow process, bigger payroll." },
        { text: "Stop asking for data that is already verified", why: "Singpass/MyInfo already holds verified customer data, so nobody has to type it or check it by hand.", mine: true },
        { text: "Launch to every merchant at once", why: "Then every rough edge hits every merchant on the same day. I went in small batches." },
      ],
    },
    principle: "The fastest step is the one you remove.",
  },
  {
    id: "underwriting",
    title: "Credit scoring & underwriting engine",
    tag: "Decision automation",
    problem: "Every application went through half a day of manual underwriting.",
    build:
      "Automated credit scoring on verified MyInfo data. Started with simple rules, then added explainable machine learning to approve more creditworthy customers with little credit history.",
    stack: ["Singpass/MyInfo API", "Rules engine", "Machine learning", "Explainable AI (XAI)", "Proprietary LMS", "React.js"],
    result: "Down from half a day, with fewer wrong approvals and wrong rejections.",
    landed:
      "Ran it in parallel with manual underwriting until the credit team agreed with its calls.",
    metric: { value: "<2 min", label: "per application" },
    ai: "Second, after rules",
    call: {
      question: "What do you build first?",
      options: [
        { text: "A machine learning model", why: "I got there too, but second. A credit team needs to see why someone was approved or rejected, and simple rules make that easy." },
        { text: "A full switch-over, no more manual checks", why: "Fast to launch, easy to distrust. The credit team needs to see it get things right first." },
        { text: "Simple rules on verified data", why: "Rules were the simplest option that worked. Machine learning came later, for good customers that traditional scorecards reject.", mine: true },
      ],
    },
    principle: "Start with the simplest thing that works. Then ask if you need AI.",
  },
  {
    id: "support",
    title: "AI customer service & lead funnel",
    tag: "AI operations",
    problem: "Queries and leads were handled by hand, so growth meant more hires.",
    build:
      "Deployed a 24/7 AI assistant on WhatsApp that answers queries, then qualifies and routes new leads to sales.",
    stack: ["OpenAI API", "WhatsApp Business API", "n8n"],
    result: "No extra hires needed at the same volume.",
    landed: "Kept a human escalation path from day one. The AI took the repetitive work, not the team's judgement.",
    metric: { value: "−96%", label: "operating cost" },
    ai: "Yes, for the repetitive work",
    call: {
      question: "Volume keeps growing. What do you do?",
      options: [
        { text: "AI for the repeat questions, people for the rest", why: "The team keeps the judgement calls and loses the copy and paste.", mine: true },
        { text: "Hire for the next wave", why: "That works until the wave after it. Cost grows as fast as the queue." },
        { text: "Let AI handle everything", why: "And when it is out of its depth? The customer is stuck and the team feels replaced." },
      ],
    },
    principle: "AI takes the repetition. People keep the judgement.",
  },
  {
    id: "collections",
    title: "Collections & repayment automation",
    tag: "Workflow automation",
    problem: "Reconciling repayments by hand took half a day, every day.",
    build: "Automated repayment tracking, tied to loan schedules and QR payments.",
    stack: ["Workato", "QR payments", "LMS integration"],
    result: "Zero reconciliation mismatches since deployment.",
    landed: "Ran both in parallel until finance trusted the numbers, then retired the spreadsheet.",
    metric: { value: "2.5 days", label: "freed per week" },
    ai: "Not needed",
    call: {
      question: "The automation is ready. When do you drop the spreadsheet?",
      options: [
        { text: "On day one", why: "If finance does not trust the numbers yet, a secret spreadsheet will appear by day two." },
        { text: "When finance trusts the numbers", why: "Going live is my milestone. Trusting it is theirs, and theirs is the one that counts.", mine: true },
        { text: "Never. Keep both, just in case", why: "Now you have two systems and twice the work. A parallel run needs an end." },
      ],
    },
    principle: "A system is only live when people stop checking it.",
  },
  {
    id: "reporting",
    title: "Group financial reporting",
    tag: "Finance automation",
    problem: "Consolidating group statements in Excel took a week.",
    build: "Automated the consolidation end to end, with no manual Excel work.",
    stack: ["NetSuite API", "Workato", "JavaScript", "Macros"],
    result: "Down from a week, so management decides on current numbers.",
    landed: "Kept the format finance already used. The speed changed, not the habits.",
    metric: { value: "10 min", label: "reporting turnaround" },
    ai: "Not needed",
    call: {
      question: "You can rebuild it any way you like. What does finance get?",
      options: [
        { text: "A new dashboard, plus training", why: "Now they are learning a new tool and checking new numbers at the same time." },
        { text: "An AI summary of the statements", why: "Reading them was never the problem. Putting them together was." },
        { text: "The same report they know, minutes later", why: "No training and no new habits, so there was very little to resist.", mine: true },
      ],
    },
    principle: "Change the speed, not the habits.",
  },
  {
    id: "bpr",
    title: "Group-wide process re-engineering",
    tag: "Operating model",
    problem: "Manual steps in every department were capping output.",
    build:
      "Interviewed the teams, mapped how work really flowed, gave every step an owner, then redesigned it and wrote new SOPs. Only then automated, with AI reading the documents.",
    stack: [
      "Miro",
      "Lucidchart",
      "Google Forms & Sheets",
      "RACI",
      "Google Docs (SOPs)",
      "Workato",
      "n8n",
      "OpenAI (OCR)",
      "Google Chat / Slack / Lark",
      "Metabase",
      "Looker Studio",
    ],
    result:
      "Across the organisation, with far less manual work in finance, ops, onboarding and reporting.",
    landed: "Mapped the work with the people doing it, so the redesign came from their pain points.",
    metric: { value: "1 wk → 2 hrs", label: "avg process turnaround" },
    ai: "Only to read documents",
    call: {
      question: "Every department is slow. Where do you start?",
      options: [
        { text: "Automate the slowest step", why: "Now you have one fast step in a broken process." },
        { text: "Ask the people doing the work", why: "They know where it hurts. Once you map it with them, the fix is theirs too.", mine: true },
        { text: "Design the new process, then announce it", why: "It looks great on slides. Then everyone goes back to the old way." },
      ],
    },
    principle: "Symptoms show up in one team. Causes usually live in the handoffs.",
  },
];

/** Each belief has a polite version and an unfiltered one (the card flips). */
export const beliefs = [
  {
    polite: "Don't optimise a broken process. Fix the process.",
    blunt:
      "If your process needs five people to manually fix what one broken system produces, you have a process problem.",
  },
  {
    polite: "Targets without resources are just wishful thinking.",
    blunt: "Setting a target without resourcing it isn't leadership. It's delegating hope.",
  },
  {
    polite: "Don't deploy AI for the sake of using AI.",
    blunt: "If you can't name the problem it solves, your AI project is just for a press release.",
  },
  {
    polite: "Measure outcomes, not activity.",
    blunt: "Busy is not a KPI.",
  },
  {
    polite: "If a system depends on one person constantly firefighting, the system is broken.",
    blunt: "If your best person is your best firefighter, you've built a fire hazard.",
  },
];

export const exploring = [
  "AI and intelligent automation",
  "Business process optimisation",
  "Enterprise transformation",
  "Change management for AI rollouts",
];
