// Apps and games built and shipped outside work. Every screenshot and clip uses made-up data.
export type Shot = { src: string; alt: string; w: number; h: number };
/** A short, silent screen recording of the app in use, with a still picture to show before it plays. */
export type Clip = { src: string; poster: string; alt: string; w: number; h: number };
export type Build = {
  name: string;
  /** Short name for the picker. */
  tab: string;
  kind: string;
  /** Apps say what was broken and what the app does; games get one line. */
  problem?: string;
  does?: string[];
  line?: string;
  stack: string[];
  status?: string;
  clip?: Clip;
  shots: Shot[];
};

const shot = (src: string, alt: string, w: number, h: number): Shot => ({ src: `/builds/${src}.jpg`, alt, w, h });
const phone = (src: string, alt: string) => shot(src, alt, 693, 1500);
const wide = (src: string, alt: string, h = 820) => shot(src, alt, 1280, h);
const clip = (name: string, alt: string, w: number, h: number): Clip => ({
  src: `/builds/clips/${name}.mp4`,
  poster: `/builds/clips/${name}.jpg`,
  alt,
  w,
  h,
});

export const builds: Build[] = [
  {
    name: "ZFC Coach",
    tab: "ZFC Coach",
    kind: "Coaching app for a personal training studio",
    problem: "Every client's program lived in a spreadsheet tab, and sessions were logged by hand.",
    does: [
      "Programs become day cards, with targets that change by phase",
      "Log a session for two clients at once, one tap per set",
      "Booking, progress and milestones in the same place",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Postgres access rules", "Vercel"],
    status: "Live at Zone Fitness Collective",
    clip: clip("zfc-v3", "ZFC Coach: a coach logs a client's sets on the number pad, and the rest timer starts", 540, 1168),
    shots: [
      phone("zfc-v8-1", "ZFC Coach: the coach's day, with their own training, small habits outside the gym and today's sessions"),
      phone("zfc-v8-2", "ZFC Coach: one session shared by two clients, switch with a tab"),
      phone("zfc-v6-roster", "ZFC Coach: the client roster, with each client's next booking and sessions left"),
      phone("zfc-v8-4", "ZFC Coach: a client's biggest gains, and the trend on each exercise"),
      phone("zfc-v8-5", "ZFC Coach: a client's page, with what comes next and last time's weights"),
      phone("zfc-v8-7", "ZFC Coach: the block report, what went up and by how much"),
      phone("zfc-v6-9", "ZFC Coach: the coach's week, with the booked sessions"),
      phone("zfc-v8-10", "ZFC Coach: the client's own side, with booked sessions, the week's streak and progress"),
      phone("zfc-v8-myweek", "ZFC Coach: the client's week, day by day, with progress through the program"),
      phone("zfc-v8-nicework", "ZFC Coach: after a session, the client sees what went up since last time"),
    ],
  },
  {
    name: "Sprout",
    tab: "Sprout",
    kind: "Baby care tracker for new parents",
    problem: "Two parents, two phones, and a notes app nobody could trust at 3 am.",
    does: [
      "One tap to log, synced across phones, works with no signal",
      "Feeding and solids plan where every fact links to its source",
      "Growth charts, check-ups, reminders and home-screen widgets",
    ],
    stack: ["JavaScript", "Installable web app", "Supabase", "Vercel functions", "Web Push"],
    status: "Private, in daily use",
    clip: clip("sprout-v3", "Sprout: one tap logs a nappy, and the day's count, timeline and list update", 540, 1168),
    shots: [
      phone("sprout-v5-1", "Sprout: a whole day at a glance, feeds, nappies and sleep"),
      phone("sprout-v5-2", "Sprout: milk pumped and drunk this week, against the week before"),
      phone("sprout-v5-3", "Sprout: ask a question, get the answer with its sources, no AI needed"),
      phone("sprout-v5-4", "Sprout: weight on the growth curves, with the percentile in words"),
      phone("sprout-v5-5", "Sprout: this week's solids plan, one new food at a time"),
      phone("sprout-v5-6", "Sprout: a one-page summary to share with the doctor"),
      phone("sprout-v5-7", "Sprout: home and lock screen widgets, in the order you pick"),
      phone("sprout-v5-8", "Sprout: the month ahead, with new foods and milestones"),
      phone("sprout-v5-9", "Sprout: the journal, one card for each day"),
      phone("sprout-v5-search", "Sprout: search finds screens, foods, guide facts and log entries as you type"),
    ],
  },
  {
    name: "Household finance",
    tab: "Finance",
    kind: "Replaced a household expenses spreadsheet",
    problem: "Splitting shared costs each month took an evening of copying statements into a sheet.",
    does: [
      "Reads bank and card statements in the browser, never uploads them",
      "Guesses the category and who pays, and learns from past months",
      "Double-entry checks, so every transfer matches its other side",
    ],
    stack: ["React", "TypeScript", "Vite", "Encrypted cloud backup", "Vercel"],
    status: "Private, used every month",
    clip: clip("finance-v1", "Household finance: four flagged transactions sorted with one click each, and the joint total updates", 960, 600),
    shots: [
      wide("finance-v3-1", "Household finance: one month, and what to take from the joint account"),
      wide("finance-2", "Household finance: reviewing a transaction, one tap to sort it"),
      wide("finance-3", "Household finance: spending over the year"),
      wide("finance-4", "Household finance: month by month, with what is still owed"),
      wide("finance-v3-5", "Household finance: rules and smart checks"),
      wide("finance-v3-6", "Household finance: spending by category, joint and personal"),
      wide("finance-v2-7", "Household finance: two statements dropped in, read and sorted on the spot"),
      wide("finance-8", "Household finance: only the ones that need a look"),
      wide("finance-9", "Household finance: double entry, a card payment matched to its other side"),
      wide("finance-10", "Household finance: each category over the months"),
    ],
  },
];

export const games: Build[] = [
  {
    name: "Hubbub",
    tab: "Hubbub",
    kind: "Party games",
    line: "21 party games. One big screen, everyone plays on their own phone. No app, no accounts.",
    stack: ["Node.js", "Live updates to every phone"],
    clip: clip("hubbub-v1", "Hubbub: four players hold on while the pot climbs, then the replay shows who let go when", 960, 600),
    shots: [
      wide("hubbub-v2-1", "Hubbub: the big screen as players join", 800),
      phone("hubbub-v2-2", "Hubbub: a player's phone after joining, with a mascot to pick"),
      wide("hubbub-v2-3", "Hubbub: the rules of the first game on the big screen", 800),
      phone("hubbub-v2-4", "Hubbub: the phone becomes the controller"),
      wide("hubbub-v2-5", "Hubbub: the pot grows while everyone holds on", 800),
      wide("hubbub-v3-8", "Hubbub: the reveal, who held on longest and lost it all", 800),
      phone("hubbub-6", "Hubbub: drawing a kite with only ten dots"),
      wide("hubbub-7", "Hubbub: the room guesses what was drawn", 800),
      phone("hubbub-9", "Hubbub: placing everyone on a map"),
      wide("hubbub-10", "Hubbub: the reveal, the crowd against one player", 800),
    ],
  },
  {
    name: "Life RPG",
    tab: "Life RPG",
    kind: "Game",
    line: "A stick-figure life sim: 28 days to train, work and win the tournament. Solo or with friends.",
    stack: ["React", "TypeScript", "WebSockets"],
    clip: clip("liferpg-v1", "Life RPG: from the town map into the gym, a timing game, and Strength goes up", 540, 1168),
    shots: [
      phone("liferpg-v2-1", "Life RPG: the town map, with a friend in the same room and a race to win"),
      phone("liferpg-2", "Life RPG: the gym, with a random event"),
      phone("liferpg-3", "Life RPG: a timing minigame"),
      phone("liferpg-4", "Life RPG: the arena ladder"),
      phone("liferpg-5", "Life RPG: a fight"),
      phone("liferpg-v2-6", "Life RPG: a shift at work, and the next promotion"),
      phone("liferpg-7", "Life RPG: home, where furniture gives perks"),
      phone("liferpg-8", "Life RPG: the market, for food, gear and work"),
      phone("liferpg-9", "Life RPG: a choice at work, safe or risky"),
      phone("liferpg-10", "Life RPG: night school"),
    ],
  },
  {
    name: "Nimbrune",
    tab: "Nimbrune",
    kind: "Game, in alpha",
    line: "An original creature-collecting game with hex-grid battles, where every boss has a trick to read and beat. Six side modes were built, then parked to keep the first release small.",
    stack: ["React", "TypeScript"],
    clip: clip("nimbrune-v1", "Nimbrune: a hex-grid battle, choosing each move until a critical hit knocks out a foe", 540, 1168),
    shots: [
      phone("nimbrune-v3-1", "Nimbrune: home at dusk, with the team on its floating island"),
      phone("nimbrune-v3-2", "Nimbrune: the adventure road map, up to the world boss"),
      phone("nimbrune-v3-3", "Nimbrune: a boss card, with its tricks in plain words and the first-win prizes"),
      phone("nimbrune-v3-4", "Nimbrune: a hex-grid battle, choosing each move"),
      phone("nimbrune-v3-5", "Nimbrune: a boss beaten, a level gained and the level cap raised"),
      phone("nimbrune-v3-6", "Nimbrune: a summon"),
      phone("nimbrune-v3-7", "Nimbrune: a creature's page, with its strengths and weak spot at a glance"),
      phone("nimbrune-v3-8", "Nimbrune: the side modes, each with its own painted backdrop. Built, then parked"),
      phone("nimbrune-v3-9", "Nimbrune: the Spire, a 50-floor tower to climb. Built, then parked"),
      phone("nimbrune-v3-10", "Nimbrune: the Daily Rift, an old boss back with a new rule each day. Built, then parked"),
    ],
  },
];
