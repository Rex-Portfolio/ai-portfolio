// "Win the Room": a fictional rollout. Each round teaches one of the beliefs in
// `content.ts`, and every choice moves trust for more than one person.

export type PersonId = "mei" | "arjun" | "sam" | "dana";

export const people: { id: PersonId; name: string; role: string; start: number }[] = [
  { id: "mei", name: "Mei", role: "Operations lead", start: 2 },
  { id: "arjun", name: "Arjun", role: "Finance manager", start: 2 },
  { id: "sam", name: "Sam", role: "Sales executive", start: 2 },
  { id: "dana", name: "Dana", role: "Managing director", start: 3 },
];

export const MAX_TRUST = 5;
/** At this level or above, someone actually uses the new system. */
export const ON_BOARD = 3;

export type Choice = {
  text: string;
  reaction: string;
  effect: Partial<Record<PersonId, number>>;
  best?: boolean;
};

export type Round = {
  who: PersonId;
  when: string;
  quote: string;
  setup: string;
  choices: Choice[];
  /** Index into `beliefs`. */
  belief: number;
};

export const rounds: Round[] = [
  {
    who: "mei",
    when: "6 weeks to launch",
    quote: "Looks great. When exactly am I supposed to learn it?",
    setup: "Mei's team will use the new system most, and Mei is already doing the work of three people.",
    choices: [
      {
        text: "Set a firm deadline. People rise to it.",
        reaction: "Mei rises to it at 11pm. Dana loves the Gantt chart.",
        effect: { mei: -2, dana: 1 },
      },
      {
        text: "Send a 40-page user guide.",
        reaction: "Mei has opened the guide. Mei has closed the guide.",
        effect: { mei: -1 },
      },
      {
        text: "Take something off Mei's plate first.",
        reaction: "“Wait, you're removing work?” Dana asks about the timeline. It holds.",
        effect: { mei: 2, dana: -1 },
        best: true,
      },
    ],
    belief: 1,
  },
  {
    who: "arjun",
    when: "4 weeks to launch",
    quote: "The old numbers are wrong too. But I know how they're wrong.",
    setup: "Arjun signs off the month-end figures. One bad number lands on Arjun's desk.",
    choices: [
      {
        text: "Run both side by side and compare.",
        reaction: "Three weeks of matching numbers. Arjun stops checking. That's the whole win.",
        effect: { arjun: 2 },
        best: true,
      },
      {
        text: "Show how many people have logged in.",
        reaction: "“I logged in to see if it was still wrong.”",
        effect: { arjun: -1, dana: 1 },
      },
      {
        text: "Mention that Dana already approved it.",
        reaction: "Arjun nods politely and saves a backup copy of everything.",
        effect: { arjun: -2 },
      },
    ],
    belief: 3,
  },
  {
    who: "sam",
    when: "2 weeks to launch",
    quote: "Love it! Super easy. No issues at all.",
    setup: "Sam logs every new deal. The new system shows none this week. Sam's old spreadsheet was edited four minutes ago.",
    choices: [
      {
        text: "Lock the spreadsheet.",
        reaction: "There is now a file called “final_v2_SAM_ONLY.xlsx”.",
        effect: { sam: -2 },
      },
      {
        text: "Ask Sam to show you how it works.",
        reaction: "One column tracks something the new system never asked about. You add it. Arjun needed it too.",
        effect: { sam: 2, arjun: 1 },
        best: true,
      },
      {
        text: "Automate the spreadsheet into the new system.",
        reaction: "Sam is thrilled. Everyone else now depends on Sam's spreadsheet.",
        effect: { sam: 1, arjun: -1, mei: -1 },
      },
    ],
    belief: 0,
  },
  {
    who: "dana",
    when: "1 week to launch",
    quote: "Our competitor just launched something with AI. Can we add AI?",
    setup: "Dana pays for the project. Nobody on the team has asked for AI, and launch is on Monday.",
    choices: [
      {
        text: "Sure. Add a chatbot.",
        reaction: "It's called Danabot. Its first answer is wrong. Mei gets the ticket.",
        effect: { dana: 1, mei: -1, sam: -1 },
      },
      {
        text: "“Which problem should it solve?”",
        reaction: "A long pause. Then a useful list. Two of the items don't need AI at all.",
        effect: { dana: 2, mei: 1 },
        best: true,
      },
      {
        text: "“No. Out of scope.”",
        reaction: "You're right. You're also not invited to the next meeting.",
        effect: { dana: -2 },
      },
    ],
    belief: 2,
  },
  {
    who: "mei",
    when: "Launch week",
    quote: "It's fine. I fixed it. Again.",
    setup: "It's live. Every error goes to Mei, who hasn't had lunch since Tuesday.",
    choices: [
      {
        text: "Give Mei a “Hero of the Month” award.",
        reaction: "It's a nice trophy. Mei is updating a resume next to it.",
        effect: { mei: -2 },
      },
      {
        text: "Hire a second Mei.",
        reaction: "Two people now fix the same error, in two different ways.",
        effect: { arjun: -1, dana: -1 },
      },
      {
        text: "Give each error an owner and fix the cause.",
        reaction: "By Friday the errors stop coming back. Mei eats lunch. Outside.",
        effect: { mei: 1, sam: 1 },
        best: true,
      },
    ],
    belief: 4,
  },
];

export type Trust = Record<PersonId, number>;

/** Trust after a list of picks (one choice index per round). */
export function trustAfter(picks: number[]): Trust {
  const trust = Object.fromEntries(people.map((p) => [p.id, p.start])) as Trust;
  picks.forEach((pick, r) => {
    for (const [id, delta] of Object.entries(rounds[r].choices[pick].effect)) {
      const key = id as PersonId;
      trust[key] = Math.min(MAX_TRUST, Math.max(0, trust[key] + delta));
    }
  });
  return trust;
}

export function ending(onBoard: number): { title: string; line: string } {
  if (onBoard === 4)
    return { title: "You won the room.", line: "Everyone uses it. Even Sam. Nobody talks about “the new system” any more, it's just how work gets done." };
  if (onBoard === 3)
    return { title: "It sticks. Mostly.", line: "Three people are in. The fourth is where I'd spend next week." };
  if (onBoard === 2)
    return { title: "Live, on paper.", line: "Half the room uses it. The other half has workarounds. The launch email said “success”." };
  return { title: "It launched. Nobody came.", line: "The system works perfectly. That was never the hard part." };
}
