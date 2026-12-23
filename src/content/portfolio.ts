/**
 * Single source of truth for everything factual on this site.
 *
 * Provenance:
 *  - Résumé (Thien_s_Resume.pdf) is authoritative for employers, dates,
 *    roles, education, awards, skills and certifications.
 *  - portfolio-v2 (github.com/thienle210303/portfolio-v2) supplied the
 *    project inventory, contact details and links.
 *  - The DoorDash narrative detail was supplied directly by Thien.
 *
 * Anything not covered by those three sources is marked `[NEEDS INPUT: ...]`
 * and is omitted from the rendered UI rather than guessed at.
 */

import { resolveSiteUrl } from "@/lib/site-url";
import type {
  HeroCopy,
  Achievement,
  CareerEntry,
  Certification,
  Companion,
  EducationEntry,
  Highlight,
  JourneyCopy,
  RecordCopy,
  NavItem,
  NowCopy,
  Origin,
  Profile,
  Project,
  SkillCategory,
  SocialLink,
  WorkCopy,
} from "@/types/portfolio";

/* -------------------------------------------------------------------------- */
/* Site                                                                        */
/* -------------------------------------------------------------------------- */

/**
 * The domain the site describes itself as living at. It drives metadataBase,
 * canonical URLs, the sitemap and JSON-LD.
 *
 * A deployment can set it without a code change with `NEXT_PUBLIC_SITE_URL`.
 * Otherwise, on Vercel, production takes the project's production domain
 * (`thienle.vercel.app` today, a custom domain the day one is connected) and a
 * preview its own hostname, so a preview never claims to be production. The
 * literal is the fallback off Vercel. See `resolveSiteUrl`.
 */
export const SITE_URL = resolveSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL,
  process.env.NEXT_PUBLIC_VERCEL_ENV === "production"
    ? process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
    : process.env.NEXT_PUBLIC_VERCEL_URL,
  "https://thienle.vercel.app",
);

/* -------------------------------------------------------------------------- */
/* Profile                                                                     */
/* -------------------------------------------------------------------------- */

export const profile = {
  name: "Thien Le",
  shortName: "Thien",
  monogram: "TL",
  title: "Software Engineer",
  // Round 32: the hero's name line, after my name and title. The round 31
  // README's words, shortened ("the data pipelines behind retail partner
  // onboarding, and the AI agent workflows around them").
  specialty: "data pipelines and AI agent workflows",
  // Round 18. Every sentence below traces to `origin`, a career entry, or a
  // metric — which the previous drafts of these fields did not. They were
  // written *about* Thien rather than *by* him, and that is what a reader was
  // picking up on. (A fifth, `intro`, was deleted in Plan B: it restated
  // `positioning` one line above it on the page.)
  //
  // `about` is three short paragraphs, deliberately: the owner asked for a
  // "quick less introduction", and this section's job is sixty seconds, not
  // a biography.
  positioning:
    "I write software for retail data at DoorDash. Before that I was a chef in my family's restaurant.",
  // Rendered nowhere since round 21 retired the hero terminal; the chat
  // indexes it without a section (answer-corpus.ts).
  focus:
    "Automated collection and integration systems — the pipelines that decide whether a retail partner can be described accurately at all.",
  // The philosophy line: one he adopted, not a fact the site asserts. It was generated rather
  // than sourced, and he asked to keep it.
  philosophy: "Unsolved is not the same as unsolvable.",
  // His own line (round 20), printed on the hero's field tag.
  motto: "Practice makes AI.",
  headline: "Just a curious kid, and this is my youth.",
  about: [
    "I moved from Kiên Giang, Việt Nam to Taylors, South Carolina in December 2018, at fifteen, with my family. I could read and write English. I could not speak it.",
    "For the next two and a half years I finished high school, worked the line and the floor at my family's restaurant, and drove for Uber Eats. I started university in chemical engineering. My friends told me to try computer science instead.",
    "Since then: three million records collected unattended for a research group, a paper manufacturing process taken off paper, and a retail catalog scraper taken from seventeen hours to three minutes. What I'm most curious about now is LLMs and machine learning.",
  ],
  email: "thienle210303@gmail.com",
  // Round 18: both set, and the round-17 comment explaining why they were
  // deliberately blank is superseded rather than deleted — the reason it gave
  // was real (an availability line advertises a job search to a current
  // employer, and a location discourages inbound), and the owner has decided
  // that trade is worth making. Recording the decision matters more than
  // recording the hesitation.
  // `availability` is rendered nowhere on the page since round 20 removed the
  // hero's rail. `location` renders nowhere; the field tag's Transplanted row
  // reads `origin.to`.
  location: "Taylors, South Carolina",
  availability: "Open to remote, and to relocation when it's worth it.",
  resumePdf: "/thien-le-resume.pdf",
  resumePdfLabel: "Thien Le — Résumé (PDF)",
} satisfies Profile;

/**
 * The only geographic fact the origin story may draw. Every caption and
 * label the story renders computes from career entries or
 * from this block — never a second, independently-typed place name.
 */
export const origin = {
  // Province level, no city (owner's decision, 2026-09-02). This one string
  // serves the origin story's captions and the résumé — the site must never
  // carry two names for one place.
  from: "Kiên Giang, Việt Nam",
  // A city, not a country (round 18).
  to: "Taylors, South Carolina",
  arrived: "December 2018",
  arrivedOn: "2018-12",
  arrivedYear: 2018,
  born: "2003-03-03",
  withFamily: true,
  english: "Basic reading, writing and listening. No speaking.",
} satisfies Origin;

/**
 * The two cats. Order is load-bearing: the lead cat is first, which is the
 * same order `Companion.tsx` draws them in.
 */
export const companions = [
  {
    id: "moon",
    name: "Moon",
    coat: "the blue cat",
    habit: "Leads, and sets the pace.",
    authoredOn: "2026-09-02",
    belongsTo: "my girlfriend",
  },
  {
    id: "mi",
    name: "Mi",
    coat: "the grey tabby",
    habit: "Follows, and gets distracted.",
    authoredOn: "2026-09-02",
    belongsTo: "my girlfriend",
  },
] satisfies readonly Companion[];

/**
 * The hero's authored words (round 21). Everything factual in the hero is read
 * from the records above; these are the lines that carry no fact of their own.
 * Deliberately not indexed by the chat: `tests/lib/hero.test.ts` fences it.
 * The Taylors chapter line is not here: it is that entry's own `headline`.
 */
export const hero = {
  // Only from 1024, where the line runs from a bamboo pole to a pine; on a
  // phone it hangs down the page from the bamboo alone.
  hintLine: "This line runs from a bamboo pole to a pine.",
  hint: "Press a chapter and I'll tell you that part.",
  // Spoken after `profile.positioning`.
  invitation: "Come in, I'll show you around.",
  chapterFronts: {
    origin: "Rice and rivers",
    "eastside-high": "Landed in SC",
    "usc-degree": "ChemE, then CS",
  },
  chapterLines: {
    origin: "Where I start. Rice, rivers, and a lot of questions.",
    "usc-degree": "Chemical engineering first, then computer science.",
    doordash: "Now I write software for retail data.",
  },
  fieldTag: {
    number: "001",
    aside: "That's me",
    habitat: "DoorDash, retail data",
    formerly: "Chef, family kitchen",
    companionsLead: "Two cats",
    status: "Still growing",
    linkLabel: "My LinkedIn",
  },
  vignette: {
    morning: "cà phê phin & cơm tấm, first",
    evening: "lẩu & bia, after work",
  },
  offDuty: "off duty",
} satisfies HeroCopy;

/** The Journey's authored words (round 21). Not indexed by the chat
 *  (`tests/lib/answers.test.ts`). The lead is true of the oak (round 22, when
 *  the drawn tree it used to describe was retired): its year is the year I
 *  landed and every tag holds a measured value, which
 *  `tests/sections/CareerTree.test.tsx` checks. */
export const journey = {
  // Round 35: the oak holds skills, not figures (Thien: "I don't like dups
  // info like that"; the figures are Work's). Each skill's year is computed
  // (src/lib/skills.ts): the earliest entry it names, or the receipt's for
  // Next. Its tools are named by those entries or by `skillCategories`
  // (tests/lib/skills.test.ts). No tag carries a number.
  heading: "The skills, as they grew.",
  lead: "Planted in 2018, still growing. Each tag is a skill: when it took root, and where I've used it.",
  watch: "Watch it grow",
  skip: "Skip",
  tagsLabel: "What I can do",
  rail: "The oak in",
  railLabel: "The oak's years",
  skills: [
    {
      id: "next",
      name: "Next",
      tools: ["Games", "AI trading agents", "3D printing"],
      where: [
        { label: "Wordification", now: "wordification" },
        { label: "TradeCorps", now: "tradecorp" },
        { label: "Chess bot", project: "chess-minmax" },
      ],
    },
    {
      id: "scraping",
      name: "Scraping",
      tools: ["Python", "Selenium", "Playwright"],
      where: [
        { label: "USC research", entry: "usc-scraping" },
        { label: "DoorDash", project: "dd-scraper-platform" },
      ],
    },
    {
      id: "fullstack",
      name: "Full stack",
      tools: ["React", "TypeScript", "Java"],
      where: [
        { label: "Code to Give", entry: "code-to-give" },
        { label: "Wordification", entry: "wordification" },
        { label: "Schaeffler", entry: "schaeffler" },
      ],
    },
    {
      id: "agents",
      name: "Agents",
      tools: ["Claude Code", "Agentic workflows", "Context engineering"],
      where: [
        { label: "DoorDash", project: "dd-feasibility-agent" },
        { label: "This site", href: "#work-this-page" },
      ],
    },
    {
      id: "models",
      name: "Models",
      tools: ["PyTorch", "Transformers", "Fine-tuning"],
      where: [{ label: "Coursework", entry: "llm-classifier" }],
    },
    {
      id: "teaching",
      name: "Teaching",
      tools: ["Java", "Data structures", "OOP"],
      where: [{ label: "USC", entry: "usc-ta" }],
    },
  ],
  vignette: {
    morning: "bánh mì on the way",
    evening: "trà đá on the corner",
  },
  // Bé Nhi, my girlfriend (round 22, her own request: "dumb dumb cute cute
  // easy mood changing"). Her name is what I call her. `says` is her line in
  // the bubble, `is` the caption under the swing and what a screen reader
  // hears. Round 24: her `huh` is her act, the double take ("Hả?", "what did
  // you say?"), so she is surprised, not confused. Not indexed by the chat.
  swing: {
    name: "Bé Nhi",
    action: "change her mood",
    moods: {
      pout: { says: "hứ!", is: "pouting" },
      grin: { says: "hihi!", is: "grinning" },
      huh: { says: "Hả?", is: "surprised" },
      sleepy: { says: "zzz…", is: "sleepy" },
      hug: { says: "mine!", is: "in love" },
    },
  },
} satisfies JourneyCopy;

/** The Work section's and the case pages' words (round 32). Not indexed by the
 *  chat. The pages' part labels follow the type's own arc. */
export const work = {
  now: {
    heading: "On the pass now.",
    lead: "What I'm making. A ticket comes down when it ships.",
    no: "No. {n}",
    see: "See the work",
    none: "No link yet",
    pointer: "On the pass, in Work",
  },
  heading: "What I built.",
  lead: "Press one to see how.",
  more: "See how it works",
  back: "All four",
  previous: "Previous",
  next: "Next",
  sheetOf: "{n} of {total}",
  how: "How",
  calls: "My calls",
  long: "The long version",
  parts: {
    problem: "The problem",
    assumption: "The assumption I broke",
    constraints: "What made it hard",
    decisions: "My calls, in full",
    paths: "What I tried first",
    failed: "What failed",
    lesson: "The lesson",
    built: "What I built",
    proof: "The proof",
    learned: "What I learned",
    next: "What I'd ask next",
    tools: "Built with",
  },
  self: {
    place: "This page · 2026",
    tag: "Colophon",
    title: "This page, built with agents",
    href: "https://github.com/thienle210303/portfolio",
    caption: "Drawn on boards first, then built and checked.",
    more: "Read the code",
    slice: "one ring a week, as wide as its commits",
    commits: "commits, {weeks} weeks",
    tests: "Tests",
    pass: "pass",
    failed: "failed",
    widths: "Widths",
    themes: "day, night",
    lighthouse: "Lighthouse",
    scores: ["Performance", "Accessibility", "Best practices", "SEO"],
    phone: "on a phone",
    shift: "Layout shift",
    js: "KB of JS",
    checked: "Checked {checked}; Lighthouse {lighthouse}.",
  },
  run: {
    go: "Run it",
    back: "Step back",
    next: "Next step",
    steps: "The steps",
    sign: "a human",
    signNote: "signs the date",
  },
} satisfies WorkCopy;

/** What I am doing now: the line items on the hero's receipt, "2025 – now"
 *  (round 30; round 27 had them in a crate on the oak, round 26 on a shoot).
 *  A few words each, no sentences (Thien). Indexed by the chat, so "what are
 *  you doing lately?" has an answer; `asOf` dates it there. Update `asOf`
 *  whenever the list changes. Oldest first. */
export const now = {
  asOf: "2026-12",
  label: "What I'm doing now",
  items: [
    {
      id: "doordash",
      name: "DoorDash",
      status: "scraping",
      line: "Retail data",
      role: "Software Engineer · Web scraping",
      since: "2025-10",
      project: "dd-scraper-platform",
    },
    {
      id: "wordification",
      name: "Wordification",
      status: "building",
      line: "Spelling game, continued",
      role: "Software Engineer",
      since: "2026-10",
      link: { href: "https://wordification.scholastechnology.com", label: "Site" },
    },
    {
      id: "tradecorp",
      name: "TradeCorps",
      status: "testing",
      line: "AI trading agents",
      role: "Rust · Python",
      since: "2026-08",
      link: { href: "https://stocent.vercel.app", label: "Stocent" },
    },
    {
      id: "3d-printing",
      name: "3D Studio",
      status: "prototyping",
      line: "AI 3D printing",
      role: "Python · Rust · Blender",
      since: "2026-11",
      link: { href: "https://3dproductstudio.vercel.app", label: "Site" },
    },
    {
      id: "game-studio",
      name: "Game Studio",
      status: "building",
      line: "Cross-platform games",
      role: "Godot · GDScript",
      since: "2026-11",
      link: { href: "https://thienle-games.vercel.app", label: "Site" },
    },
  ],
} satisfies NowCopy;

/** The Diary's authored words (round 21, the NatRecordFinal board; named the
 *  Diary and bound as a book in round 23, its section id still `record`). Not
 *  indexed by the chat. `{first}` and `{last}` are the slice's own years. */
export const record = {
  name: "Diary",
  pressed: {
    heading: "Pressed, waiting to dry.",
    lead: "My best ones, pressed between the pages. Give them a few years.",
    slice: "A tree slice: {first} at the heart, {last} at the bark. Wider rings, busier years.",
  },
  contents: {
    heading: "Contents",
    note: "Every line is a link. Swipe, or turn a corner.",
    continued: "Contents, continued",
  },
  certificates: "Certificates I've collected",
  // Round 37: the album after Work, every certificate and award (v3: prints).
  album: {
    heading: "The real ones.",
    lead: "My certificates and awards. Press one to read it.",
    link: "The whole album",
  },
  funFactLabel: "Fun fact",
  bookLabel: "My diary, one page at a time",
  tabsLabel: "Show pages of one kind",
  vignette: {
    morning: "cà phê sữa đá, while I write",
    evening: "chè, while I write",
  },
} satisfies RecordCopy;

export const socialLinks = [
  {
    id: "github",
    platform: "GitHub",
    label: "GitHub",
    handle: "thienle210303",
    href: "https://github.com/thienle210303",
    external: true,
  },
  {
    id: "linkedin",
    platform: "LinkedIn",
    label: "LinkedIn",
    handle: "in/thienle210303",
    href: "https://www.linkedin.com/in/thienle210303",
    external: true,
  },
  {
    id: "email",
    platform: "Email",
    label: "Email",
    handle: profile.email,
    href: `mailto:${profile.email}`,
    external: false,
  },
] satisfies readonly SocialLink[];

// Order must match the render order in src/app/page.tsx: the nav doubles as
// the page's table of contents, and a nav that lists sections in a different
// order than the page scrolls through them is actively misleading.
// Round 21: three sections (a Record section is planned). Worlds is gone, and
// `#worlds` now lands on About (src/sections/Hero/anchors.ts). Selected Work
// and Skills went in round 18; round 32 brings the case studies back as Work,
// right after About, drawn rather than written. The Journey is the `tree` section,
// labelled "Journey" because that is what a hiring manager scans for, and it
// answers both #tree and #journey (src/sections/CareerTree/CareerTree.tsx).
export const navItems = [
  { id: "nav-about", sectionId: "about", label: "About" },
  { id: "nav-work", sectionId: "work", label: "Work" },
  { id: "nav-tree", sectionId: "tree", label: "Journey" },
  { id: "nav-record", sectionId: "record", label: "Diary" },
  { id: "nav-contact", sectionId: "contact", label: "Contact" },
] satisfies readonly NavItem[];

/* -------------------------------------------------------------------------- */
/* Career — canonical source for organisations, roles and dates                */
/* -------------------------------------------------------------------------- */

export const careerEntries = [
  {
    id: "doordash",
    type: "work",
    dateRange: "October 2025 — Present",
    sortKey: "2025-10",
    role: "Software Engineer",
    organization: "DoorDash, Inc.",
    featured: true,
    headline: "Reverse engineering scraper: 17 hours to 3 minutes.",
    // Omitted on purpose: no other career entry carries one, so a single
    // location here reads as an inconsistency rather than information.
    locationOrMode: undefined,
    context:
      "Retail data — the pipelines and integrations that decide whether a retail partner can be represented accurately on the platform.",
    responsibilities: [
      "Build production web scrapers that generate the structured datasets powering retail partner onboarding.",
      "Maintain operating hours, holiday schedules and location data across 20+ live retailer integrations.",
      "Set the shared standards other engineers build collection work against.",
    ],
    built: [
      "An agentic scraping platform with reusable AI skills, multi-agent orchestration and deterministic validation gates.",
      "Production Python/Scrapy and Kotlin pipelines processing millions of SKU-location records.",
      "A monthly eight-stage SKU governance pipeline, collapsed from a manual process into a single run.",
      "Automated nationwide store-data audits across the live integrations.",
      "A multi-strategy agent workflow that assesses whether a retailer's public catalog can support an integration.",
    ],
    impact: [
      "Re-engineered a major retailer's catalog scraper from HTML crawling to a direct API: runtime 17 hours to 3 minutes, coverage 654 to 1,529 products, failures 3.9% to zero, plus hidden data the crawl never reached.",
      "Automated SKU retirement and recovery: $12M+ GOV over 10 months.",
      "Built a multi-agent AI scraping platform supporting 264 production scrapers across 88 retailers. It finds data sources, gets past bot checks, writes the code and validates it.",
      "Launched 79 merchants with the team: 20K+ stores and 2M+ SKUs, including ABG, Adidas, AutoZone, Harbor Freight and Oniverse.",
      "Rebuilt Rural King's inventory pipeline: 10x the SKUs, 83% less runtime, 49% fewer requests and 7x the GOV overnight.",
      "Built Best Buy's API integration, DoorDash's first affiliate shipping: $37K+ GOV.",
      "Unblocked $164K+ GOV by fixing image ingestion and automating image rehosting.",
      "Brought every merchant a third-party vendor scraped in-house: 100% in-house scraping for 2027.",
      "40+ merchants and 20+ live integrations kept current on hours, holidays and location data.",
      "Reduced cancellations caused by stale hours and unreported closures.",
      "Built an agent-driven onboarding workflow that adapts to every merchant: onboarded merchants went from 2 to 25 a month.",
    ],
    learned:
      "Throughput problems in data work are usually organisational before they are technical. The scraper was never the unit that needed fixing — the way scrapers got made was.",
    technologies: [
      "Python",
      "Kotlin",
      "Scrapy",
      "Playwright",
      "Snowflake",
      "Databricks",
      "PostgreSQL",
      "Zyte API",
      "gRPC",
      "Docker",
      "HTTP / API analysis",
      "SQL",
      "Claude Code",
    ],
    diary: {
      bullets: [
        "Coverage 654 to 1,529 products, and failures 3.9% to zero.",
        "SKU retirement and recovery: $12M+ GOV over 10 months.",
        "264 production scrapers across 88 retailers, and 79 merchant launches.",
        "Onboarded merchants from 2 to 25 a month.",
      ],
      figure: { kind: "before-after", caption: "One catalog scraper's runtime", before: { label: "17 hours", value: 1020 }, after: { label: "3 minutes", value: 3 } },
      // APPROVED 2026-12-15 by Thien
      funFact: "What did I build at DoorDash? A Scraping Bridge to Dashtination!",
    },
  },
  {
    id: "wordification",
    type: "work",
    dateRange: "May 2024 — May 2025 · Rejoined October 2026 — Present",
    sortKey: "2024-05-b",
    role: "Software Engineer",
    organization: "Wordification by ScholarsTech LLC",
    featured: true,
    headline: "Built a speech QA pipeline with 99.9% validated audio accuracy.",
    locationOrMode: undefined,
    context:
      "The Wordification™ Project — a web-based system for language-based (rather than memory-based) English spelling instruction.",
    responsibilities: [
      "Ship features across the frontend, backend and database layers of a RedwoodJS application.",
      "Integrate and validate third-party speech services.",
    ],
    built: [
      "A gamified, AI-powered literacy platform with dialect-adapted speech models, built end to end.",
      "A no-account interactive game preview, letting an educator play a lesson from the student's side and validate teacher-configured content before assigning it.",
      "An automated speech QA pipeline with ElevenLabs and Google Cloud: it checks each transcript, trims silence and regenerates what it hears wrong.",
    ],
    impact: [
      "The preview removed account creation as a prerequisite for evaluating the product.",
      "99.9% validated audio accuracy through transcript verification and automatic regeneration.",
      "50+ issues resolved across frontend, backend and database layers.",
      "Rejoined in October 2026 to speed up the project.",
    ],
    learned:
      "The highest-leverage feature was the one that removed a step before the product could be judged at all.",
    technologies: ["RedwoodJS", "TypeScript", "GraphQL", "Prisma", "ElevenLabs API", "Google Cloud"],
    link: {
      label: "wordification.scholastechnology.com",
      href: "https://wordification.scholastechnology.com/",
    },
    diary: {
      bullets: [
        "50+ issues resolved across the frontend, backend and database.",
        "A no-account game preview, so an educator can play a lesson before assigning it.",
        "Speech QA that verifies each transcript and regenerates what it hears wrong.",
      ],
      figure: { kind: "count", caption: "Issues resolved", total: 50 },
      // APPROVED 2026-11-01 by Thien
      funFact: "ElevenLabs says each word, Google's speech recognition listens back, and a miss gets regenerated.",
    },
  },
  {
    id: "schaeffler",
    type: "work",
    dateRange: "May 2024 — August 2024",
    sortKey: "2024-05-a",
    endSortKey: "2024-08",
    role: "Software Engineer Co-op",
    organization: "Schaeffler Group",
    featured: true,
    headline: "Moved paper setup sheets to low-code; my Java lifted throughput 96%.",
    locationOrMode: undefined,
    context:
      "Shop-floor manufacturing operations still running on paper process setup sheets.",
    responsibilities: [
      "Develop and deploy a low-code application replacing paper-based manufacturing workflows.",
      "Work directly with operators, technicians and engineers as the actual users.",
    ],
    built: [
      "A low-code application with version control, role-based access control and reusable templates.",
      "Custom Java functions integrated into the low-code platform.",
      "A Jira Issues Collector API integration for real-time production debugging, plus automated Zebra label printing.",
    ],
    impact: [
      "96% increase in production throughput after integrating custom Java functions.",
      "Fuzzy matching across 1M+ legacy records at 99.9% accuracy using the Damerau–Levenshtein algorithm.",
    ],
    learned:
      "Low-code platforms are a constraint, not a ceiling. The interesting work was deciding exactly where to escape into real Java and where the platform was genuinely faster.",
    technologies: ["Mendix", "Java", "External APIs", "Damerau–Levenshtein"],
    diary: {
      bullets: [
        "Fuzzy matching across 1M+ legacy records at 99.9% accuracy.",
        "A low-code app with version control, role-based access control and reusable templates.",
        "A Jira collector for live production debugging, and automated Zebra label printing.",
      ],
      figure: { kind: "before-after", caption: "Production throughput", before: { label: "Paper setup sheets", value: 100 }, after: { label: "+96% with my Java", value: 196 } },
      // APPROVED 2026-11-01 by Thien
      funFact: "I fuzzy-matched 1M+ legacy records with the Damerau–Levenshtein algorithm, a name with two surnames in it.",
    },
  },
  {
    // Round 18 date fix. `D:\Project\Portfolio-v2`'s own experience data
    // records this role as starting August 2022; the résumé said "August 2023"
    // until December 2026, when it was corrected to August 2022 too. The site was
    // understating a year of research — and it is the year the CS switch
    // happened, which makes it the year the two halves of the story meet.
    id: "usc-scraping",
    type: "work",
    dateRange: "August 2022 — May 2025",
    sortKey: "2022-08",
    endSortKey: "2025-05",
    role: "Software Engineer",
    organization: "University of South Carolina",
    featured: true,
    headline: "Collected 3M+ Amazon and Kroger records at 99.9% success, unattended for months.",
    locationOrMode: undefined,
    context:
      "Research data collection that had to keep running unattended for months at a time.",
    responsibilities: [
      "Design and operate resilient collection systems for long-running research datasets.",
      "Keep collection viable across sites actively defending against automated traffic.",
    ],
    built: [
      "Resilient scrapers that mimic human interaction patterns to avoid detection.",
      "A breadth-first traversal of product and seller networks to maximise crawl coverage.",
    ],
    impact: [
      "3M+ Amazon and Kroger product and seller records generated at a 99.9% success rate across months-long production runs.",
      "95% more crawl throughput by executing custom JavaScript inside Selenium for direct DOM extraction, replacing element-by-element WebDriver calls.",
      "Modelled seller–product relationships as a graph and crawled breadth-first, prioritising sellers by rating, review volume and product count while preventing duplicate traversal.",
    ],
    learned:
      "Reliability over months is a different discipline from correctness on one run. Everything that could drift, eventually did.",
    technologies: ["Python", "Selenium", "JavaScript", "DOM", "BFS"],
    diary: {
      bullets: [
        "3M+ Amazon and Kroger records at a 99.9% success rate.",
        "Custom JavaScript inside Selenium replaced element-by-element WebDriver calls.",
        "Sellers and products crawled breadth-first as a graph, by rating, review volume and product count.",
      ],
      figure: { kind: "before-after", caption: "Crawl throughput", before: { label: "Element by element", value: 100 }, after: { label: "+95% in one script", value: 195 } },
      // APPROVED 2026-11-01 by Thien
    },
  },
  {
    id: "usc-ta",
    type: "work",
    dateRange: "August 2023 — May 2025",
    sortKey: "2023-08-a",
    endSortKey: "2025-05",
    role: "Undergraduate Teaching Assistant",
    organization: "University of South Carolina",
    headline: "Led Algorithm Design labs for 30+ students; helped 200+ in open lab.",
    locationOrMode: undefined,
    context:
      "Two course tracks: Algorithm Design I & II, and Introduction to Computer Concepts & General Programming.",
    responsibilities: [
      "Lead lab sessions for Algorithm Design I & II covering data structures and algorithms.",
      "Support students during open lab hours for the introductory programming courses.",
    ],
    built: [],
    impact: [
      "Led lab sessions for 30+ students in Algorithm Design I & II.",
      "Supported 200+ students during open lab hours.",
    ],
    learned:
      "Explaining a data structure to someone who isn't a CS major is the fastest way to find out whether you understand it.",
    technologies: ["Java", "Data structures", "OOP", "Python", "JavaScript", "HTML/CSS"],
    diary: {
      bullets: [
        "Led lab sessions for 30+ students in Algorithm Design I & II.",
        "Labs on data structures and algorithms.",
        "Open lab hours for the introductory programming courses.",
      ],
      figure: { kind: "count", caption: "Each dot is ten students", total: 200, per: 10 },
      // APPROVED 2026-11-01 by Thien
    },
  },
  {
    id: "usc-degree",
    type: "learning",
    dateRange: "August 2021 — May 2025",
    sortKey: "2021-08-b",
    endSortKey: "2025-05",
    role: "B.S. Computer Science, Cybersecurity minor",
    organization: "University of South Carolina",
    locationOrMode: undefined,
    context:
      "The degree I finished, in computer science with a cybersecurity minor — after starting in chemical engineering. GPA 3.8.",
    responsibilities: [],
    built: [],
    impact: ["Graduated with a 3.8 GPA.", "Dean's List, 2021–2025."],
    learned:
      "The cybersecurity minor changed how I read systems — I started looking for what a system assumes about the people using it.",
    technologies: [],
    diary: {
      highlight: { value: "3.8", label: "GPA, Dean's List 2021–2025" },
      bullets: [
        "Computer science with a cybersecurity minor.",
        "Dean's List, 2021–2025.",
        "Started in chemical engineering, then switched.",
      ],
      figure: { kind: "drawing", caption: "Graduated May 2025", name: "diary-cap" },
      // APPROVED 2026-11-01 by Thien
      funFact: "The cybersecurity minor changed how I read systems: I started looking for what a system assumes about the people using it.",
    },
  },
  {
    id: "graduation",
    type: "milestone",
    dateRange: "May 2025",
    sortKey: "2025-05-e",
    role: "Graduated — B.S. Computer Science",
    organization: "University of South Carolina",
    locationOrMode: undefined,
    context: "Cybersecurity minor, 3.8 GPA, Dean's List 2021–2025.",
    responsibilities: [],
    built: [],
    impact: [],
    learned: undefined,
    technologies: [],
  },
  {
    id: "cockyhacks",
    type: "milestone",
    dateRange: "April 2024",
    sortKey: "2024-04",
    role: "Best Design — MentorHub",
    organization: "CockyHacks, ACM@USC",
    featured: true,
    award: {
      src: "/media/certificates/cockyhacks.jpg",
      width: 1024,
      height: 576,
      alt: "CockyHacks 2024, Best Design: MentorHub, by Aarsh Patel, Maximus Fernandez and Thien Le.",
    },
    locationOrMode: undefined,
    context:
      "Led a team of three to build a responsive web application connecting students with academic mentors.",
    responsibilities: [],
    built: ["MentorHub — a mentorship-matching web application built during the hackathon."],
    impact: ["Best Design."],
    learned: undefined,
    technologies: ["Python/Flask", "JavaScript/React", "APIs"],
    link: {
      label: "github.com/aarshrpatel/MentorHub",
      href: "https://github.com/aarshrpatel/MentorHub",
    },
    // public/media/mentorhub.mp4 is the full, unedited screen recording. It
    // shows a login, a breach popup and teammates' names, all approved by the
    // owner on 2026-10-09 (docs/feedback-tracker.md); do not trim or blur it.
    recording: "mentorhub",
    recordingDescription:
      "A mentorship app's welcome page and About Us page, then a login, a dashboard with a profile card, a Discovery page of eight subject buttons, and a Mentors list with a search box.",
    diary: {
      highlight: { value: "Best Design", label: "MentorHub, at CockyHacks" },
      bullets: [
        "Led a team of three.",
        "MentorHub: a mentorship-matching web application, built during the hackathon.",
        "Python/Flask and React behind it, with APIs.",
      ],
      figure: { kind: "count", caption: "A team of three", total: 3 },
      // APPROVED 2026-11-01 by Thien
    },
  },
  {
    id: "code-to-give",
    type: "milestone",
    dateRange: "April 2023",
    sortKey: "2023-04",
    role: "2nd Place — Food Route",
    organization: "Code to Give Hackathon, Morgan Stanley",
    award: {
      src: "/media/certificates/code-to-give.jpg",
      width: 1024,
      height: 792,
      alt: "Morgan Stanley's winner's certificate of recognition: 2nd place in the Code to Give Hackathon, Alpharetta 2023, team Atlanta Community Food Bank Team 4.",
    },
    locationOrMode: undefined,
    context:
      "Built a web application routing people to food based on their location and preferences.",
    responsibilities: [],
    built: ["Food Route — a location- and preference-aware routing application."],
    impact: ["2nd place."],
    learned: undefined,
    technologies: ["Python/Flask", "JavaScript/React", "Redux", "SQL"],
    link: {
      label: "github.com/mellieho9/MSCodeToGive2023Project",
      href: "https://github.com/mellieho9/MSCodeToGive2023Project",
    },
    // public/media/foodroute.mp4 is trimmed with `-ss 0.3`: the GIF's first
    // three frames show a sign-in form with an email address. Re-encode with
    // the same offset (docs/feedback-tracker.md, Plan D close-out), never without.
    recording: "foodroute",
    recordingDescription:
      "A food bank's ordering site: items with stock and expiry dates, an order being placed, and a delivery-status table with a map of marked sites joined by lines.",
    diary: {
      highlight: { value: "2nd place", label: "Food Route, Code to Give" },
      bullets: [
        "2nd place at Morgan Stanley's Code to Give Hackathon.",
        "Food Route routed people to food by their location and preferences.",
        "Python/Flask and React, with Redux and SQL.",
      ],
      figure: { kind: "drawing", caption: "2nd place", name: "diary-podium" },
      // APPROVED 2026-11-01 by Thien
    },
  },
  {
    id: "capstone",
    type: "milestone",
    dateRange: "May 2025",
    sortKey: "2025-05-b",
    role: "Automotive GenAI Capstone",
    organization: "University of South Carolina",
    locationOrMode: undefined,
    context: "Senior capstone project.",
    responsibilities: [],
    built: [
      "An AI-powered chatbot recommending real-time vehicle data with generated navigation links.",
    ],
    impact: [],
    learned: undefined,
    technologies: ["C#/ASP.NET", "JavaScript/React", "Azure", "AI"],
  },
  {
    id: "llm-classifier",
    type: "milestone",
    dateRange: "May 2025",
    sortKey: "2025-05-a",
    role: "LLM Reviewer Classification",
    organization: "Coursework project",
    locationOrMode: undefined,
    context: "Fine-tuning study on review sentiment classification.",
    responsibilities: [],
    built: ["A DistilBERT classifier fine-tuned on a 50K IMDB review dataset."],
    impact: ["92% accuracy."],
    learned: undefined,
    technologies: ["PyTorch", "Transformers", "DistilBERT", "GPT-2", "Fine-tuning"],
    diary: {
      // APPROVED 2026-11-01 by Thien
    },
  },
  {
    id: "magellan",
    type: "milestone",
    dateRange: "2024 — 2025",
    sortKey: "2024-09",
    role: "Magellan Research Award — TRIO",
    organization: "University of South Carolina",
    locationOrMode: undefined,
    context: "Undergraduate research award.",
    responsibilities: [],
    built: [],
    impact: [],
    learned: undefined,
    technologies: [],
  },
  {
    id: "acm-webmaster",
    type: "milestone",
    dateRange: "2024",
    sortKey: "2024-01",
    role: "Webmaster",
    organization: "ACM@USC",
    locationOrMode: undefined,
    context: "Chapter leadership.",
    responsibilities: ["Maintained the chapter's web presence."],
    built: [],
    impact: [],
    learned: undefined,
    technologies: [],
    diary: {
      // APPROVED 2026-11-01 by Thien
      funFact: "ACM@USC, the chapter whose website I looked after, also ran the CockyHacks where MentorHub won Best Design.",
    },
  },
  {
    id: "deans-list",
    type: "milestone",
    dateRange: "2021 — 2025",
    sortKey: "2021-09",
    role: "Dean's List",
    organization: "University of South Carolina",
    locationOrMode: undefined,
    context: "Every year of the degree.",
    responsibilities: [],
    built: [],
    impact: [],
    learned: undefined,
    technologies: [],
  },
  /* ---------------------------------------------------------------------- */
  /* Round 18: the years before the degree.                                  */
  /*                                                                         */
  /* Every fact below came from the owner directly (2026-09-30 input sheet)   */
  /* or from `D:\Project\Portfolio-v2`. None of it is on the résumé, which is */
  /* exactly why the site did not have it: the content layer only ever read   */
  /* the résumé, the old repo's project list, and one DoorDash narrative      */
  /* detail. A résumé starts at the degree. A journey does not.               */
  /* ---------------------------------------------------------------------- */
  /*
   * The facts in these six entries are his. The `learned` field of every
   * entry below and `usc-honors-ta.responsibilities` ("give written
   * feedback") were drafted for him and APPROVED as written on 2026-10-02;
   * `self-taught-gap.learned`, `usc-cheme.learned` and `cs-switch.context`
   * are his own words from 2026-10-10. Edit them as his words, not as
   * placeholders.
   */
  {
    id: "eastside-high",
    type: "learning",
    dateRange: "2018 — June 2021",
    sortKey: "2018-12",
    endSortKey: "2021-06",
    role: "High school",
    organization: "Eastside High School, Taylors, South Carolina",
    headline: "Started American high school three weeks after I landed.",
    locationOrMode: undefined,
    context:
      "Three years of American high school, started three weeks after landing, in a language I could read and write but not speak.",
    responsibilities: [],
    built: [],
    impact: [],
    learned:
      "Reading a language and speaking it are different skills, and only one of them can be practised alone.",
    technologies: [],
    diary: {
      // APPROVED 2026-11-01 by Thien
      funFact: "I landed in December 2018, at fifteen, and was in an American classroom three weeks later.",
    },
  },
  {
    id: "fu-of-kyoto",
    type: "work",
    // The end is his (2026-10-02): "I believe I stop working after first
    // summer 2022" — the summer after his first university year. So it ran
    // INTO university, through `usc-cheme`, and stopped before the fall.
    // "2022-07" is the last summer month that does not touch the fall
    // semester. TRAP: `concurrentWith` compares months inclusively, and
    // `usc-scraping` starts 2022-08 — ending this at "2022-08" would draw a
    // "Ran alongside" line to research he says he did not overlap.
    dateRange: "2019 — Summer 2022",
    sortKey: "2019-01",
    endSortKey: "2022-07",
    role: "Chef and server",
    organization: "Fu of Kyoto",
    headline: "Our family restaurant, both sides: cooking on the line, waiting tables.",
    locationOrMode: undefined,
    context:
      "The family restaurant. Both sides of it — cooking on the line, and waiting tables in the language I was still learning.",
    responsibilities: [
      "Cook on the line during service.",
      "Serve tables, take orders, and handle the front of house.",
    ],
    built: [],
    impact: [],
    learned:
      "Service is a system under load, and the kitchen teaches you where a process actually breaks faster than any diagram.",
    technologies: [],
    diary: {
      // APPROVED 2026-11-01 by Thien
      funFact: "I worked both sides of the family restaurant: the line, and the floor.",
    },
  },
  {
    id: "self-taught-gap",
    type: "learning",
    // No `endSortKey` on purpose: it has no end. The owner (2026-10-01): "It
    // carried on — I still do some of it." An entry without one is treated as
    // still running, which is the true reading here.
    dateRange: "2019 — Present",
    sortKey: "2019-06",
    role: "Whatever I felt like learning",
    // Round 22: "No institution" read like a placeholder left in the
    // Record's row ("Whatever I felt like learning, No institution").
    organization: "On my own",
    headline: "Drove for Uber Eats; taught myself plants, an aquarium, stocks and finance.",
    locationOrMode: undefined,
    // The owner's own description of this period was "just being bored and
    // live day by day". That line is better than anything this file could
    // write about him, and it is the one string in this round that must not
    // ship without him approving it — he asked that nothing go public that is
    // "not worth it". It is deliberately NOT authored here. What is authored
    // is only what he did. On 2026-10-02 he cut the hobby list; on 2026-11-01
    // (round 23) he asked for it back, by name: growing plants, a planted
    // aquarium, trading stocks, investing and personal finance. What he is
    // curious about now, LLMs and machine learning, lives in `profile.about`.
    context:
      "Drove for Uber Eats, and taught myself whatever I was curious about: growing plants, a planted aquarium, trading stocks, investing and personal finance.",
    responsibilities: [],
    built: [],
    impact: [],
    learned:
      "Just curiosity, and a kid who wanted to explore something.",
    technologies: [],
    diary: {
      blurb: "Drove for Uber Eats, and taught myself whatever I was curious about.",
      bullets: [
        "Growing plants.",
        "A planted aquarium.",
        "Learning to trade stocks.",
        "Investing, and personal finance.",
      ],
      figure: { kind: "drawing", caption: "Plants, an aquarium, stocks and money", name: "diary-selftaught" },
      // APPROVED 2026-11-01 by Thien
      funFact: "It never stopped. I still do some of it.",
    },
  },
  {
    id: "usc-cheme",
    type: "learning",
    dateRange: "August 2021 — May 2022",
    sortKey: "2021-08-a",
    endSortKey: "2022-05",
    role: "Chemical engineering",
    organization: "University of South Carolina",
    headline: "Chemical engineering: my first major, not the one I graduated in.",
    locationOrMode: undefined,
    context: "The first major. Not the one I graduated in.",
    responsibilities: [],
    built: [],
    impact: [],
    learned:
      "No chemical equation seemed more interesting than a linear equation.",
    technologies: [],
    diary: {
      // APPROVED 2026-11-01 by Thien
      funFact: "No chemical equation seemed more interesting than a linear equation.",
    },
  },
  {
    id: "cs-switch",
    type: "milestone",
    dateRange: "2022",
    sortKey: "2022-01",
    role: "Switched to computer science",
    organization: "University of South Carolina",
    headline: "My friends said try it. I did, and it stuck.",
    locationOrMode: undefined,
    context:
      "An unsure decision that turned out to be the best decision.",
    responsibilities: [],
    built: [],
    impact: [],
    learned: "The recommendation was worth more than the plan.",
    technologies: [],
    diary: {
      // APPROVED 2026-11-01 by Thien
      funFact: "My friends told me to try computer science, and the recommendation was worth more than the plan.",
    },
  },
  {
    id: "usc-honors-ta",
    type: "work",
    dateRange: "August 2023 — May 2025",
    sortKey: "2023-08-c",
    endSortKey: "2025-05",
    role: "Honors Teaching Assistant",
    organization: "University of South Carolina",
    headline: "Graded and supported a 24+ student honors section of non-majors.",
    locationOrMode: undefined,
    context:
      "The honors section of Introduction to Computer Concepts & General Applications Programming — students who are not computer science majors.",
    responsibilities: [
      "Support the honors section and lead open lab hours.",
      "Grade assignments and give written feedback.",
    ],
    built: [],
    impact: ["Supported and graded a 24+ student honors section."],
    learned:
      "Teaching people who did not choose this subject is the fastest way to find out which parts of it you only think you understand.",
    technologies: ["JavaScript", "HTML/CSS", "Python"],
    diary: {
      // APPROVED 2026-11-01 by Thien
      funFact: "Teaching people who did not choose this subject shows me which parts I only think I understand.",
    },
  },
] satisfies readonly CareerEntry[];

export function careerEntryById(id: string): CareerEntry | undefined {
  return careerEntries.find((entry) => entry.id === id);
}

/* -------------------------------------------------------------------------- */
/* Selected work                                                               */
/* -------------------------------------------------------------------------- */

export const projects = [
  {
    id: "dd-feasibility-agent",
    title: "The one-hour feasibility question",
    tagline:
      "A multi-strategy agent workflow that tells whether a retailer's public catalog can support an integration in under an hour, not days.",
    careerEntryId: "doordash",
    status: "shipped",
    featured: true,

    problem:
      "Deciding whether a retailer could be onboarded meant a slow, manual investigation of their public storefront: what data exists, where it lives, how it's served, and whether it can be collected reliably enough to keep a live integration accurate. Every retailer was a fresh start, and the answer arrived late enough to threaten launch dates.",
    whyItMattered:
      "The assessment sat on the critical path. A retailer we couldn't evaluate quickly was a retailer we couldn't commit to, and the half-year onboarding targets were built out of those commitments.",
    assumption:
      "That this was irreducibly manual senior-engineer judgement — or work you outsourced to a specialist scraping vendor.",

    constraints: [
      "Under an hour per retailer, end to end, or it doesn't change the decision timeline.",
      "Public surfaces only, within the scope of a prospective retail partnership.",
      "The output has to be trustworthy enough to commit a launch date to — a confident wrong answer is worse than a slow one.",
      "Every retailer is architecturally different; no single strategy generalises.",
    ],
    responsibility:
      "I designed and built the workflow, and owned the judgement calls about what it should and shouldn't attempt.",

    decisions: [
      "Run several independent strategies in parallel rather than one 'correct' pipeline — static source analysis, network/API surface analysis, sitemap and robots.txt reading, and real-browser observation each see things the others miss.",
      "Drive a real Chrome session through Playwright rather than only issuing bare requests, so the workflow observes what the site actually does — which calls fire, in what order, and what triggers them.",
      "Treat the site's own structure as the specification: derive endpoint shapes, parameters, pagination behaviour and rate limits from observation rather than assuming a standard.",
      "Make the deliverable a feasibility judgement with its reasoning attached, not a raw dump. A human has to be able to disagree with it.",
      "Keep the destructive-adjacent parts human-gated: the workflow investigates and reports, it doesn't unilaterally start collecting at scale.",
    ],
    pathsExplored: [
      "A single general-purpose crawler — too shallow; it found pages but not the data-serving mechanics behind them.",
      "Pure request-level analysis without a browser — missed everything driven by client-side execution and event timing.",
      "Static source inspection alone — surfaced embedded data on some sites, nothing on others.",
      "Combining all of the above as parallel agents with a synthesis step — this is what worked.",
    ],
    whatFailed:
      "Early single-strategy versions produced confident conclusions from partial evidence. A site whose catalog was served through client-side calls would be scored as thin because the first pass never saw those calls fire.",
    failureLesson:
      "One strategy's blind spot reads exactly like an absence of data. Cross-checking independent strategies against each other is what turns 'I found nothing' into 'there is nothing' — and those are very different answers to hand a stakeholder.",

    built: [
      "A dynamic multi-agent workflow that investigates a retailer site through several independent strategies and reconciles the findings.",
      "Real-browser observation via Playwright to capture how and when a site's data calls are actually triggered.",
      "Structural analysis of robots.txt, sitemaps and page source, including data embedded in the source itself.",
      "A synthesis step producing a feasibility judgement with its supporting evidence attached.",
    ],
    workflow: {
      beforeLabel: "Before — manual investigation",
      afterLabel: "After — parallel strategies, one hour",
      before: [
        { label: "Engineer opens the site by hand" },
        { label: "Clicks through, reads source, guesses at structure" },
        { label: "Writes a throwaway probe script" },
        { label: "Repeats per retailer, from scratch", note: "days of elapsed time" },
        { label: "Feasibility answered late, or outsourced" },
      ],
      after: [
        { label: "Point the workflow at the retailer" },
        {
          label: "Strategies run in parallel",
          note: "source · network · sitemap · real browser",
        },
        { label: "Findings cross-checked against each other" },
        { label: "Feasibility judgement with evidence attached", note: "< 1 hour" },
        { label: "Human reviews and commits the launch decision" },
      ],
    },

    metrics: [
      {
        label: "Time to a feasibility answer",
        before: "Days of manual investigation",
        after: "Under 1 hour, end to end",
        source: "Recorded benchmark — DoorDash retailer feasibility workflow",
      },
    ],
    proof: [
      "A full retailer assessment completes in under an hour — a recorded benchmark, against days of manual investigation before.",
      "Multiple retail partners assessed and brought live on the platform.",
      "Contributed to closing out the half-year retail onboarding goal.",
      "Adopted by the team as the basis for internal collection tooling, reducing reliance on external scraping vendors.",
    ],

    learned:
      "The valuable output was never the data — it was a defensible answer to 'can we commit to this?' delivered while the answer still mattered. Speed changed what the question was for.",
    nextQuestion:
      "How much of the feasibility judgement can be made continuously rather than once? A retailer that was viable in January may not be in June, and nobody currently finds out until something breaks.",

    technologies: [
      "Python",
      "Playwright",
      "Multi-agent workflows",
      "HTTP / API analysis",
      "Claude Code",
    ],
    inProgressNote:
      "This work is internal to DoorDash, so there is no public demo or source link.",
    // Round 32: shown, not told. Every figure here is in `metrics` or the
    // DoorDash entry's `impact` (tests/lib/showcase.test.ts).
    showcase: {
      big: "< 1 h",
      small: "from days",
      caption: "Four strategies at once, cross-checked.",
      drawing: {
        kind: "agents",
        before: "days, by hand",
        lanes: ["source", "network", "sitemap", "browser"],
        verdict: "feasible",
      },
      figures: [
        {
          kind: "before-after",
          caption: "Merchants onboarded",
          before: { label: "2 merchants a month", value: 2 },
          after: { label: "25, with the agent workflow", value: 25 },
        },
      ],
      calls: ["Four strategies, then cross-check.", "One blind spot looks like no data.", "A human signs off."],
    },
  },

  {
    id: "dd-scraper-platform",
    title: "264 scrapers, all in-house",
    tagline:
      "Turning one-off collection scripts into a standardised delivery system — and taking a legacy scraper from 17 hours to 3 minutes along the way.",
    careerEntryId: "doordash",
    status: "shipped",
    featured: true,

    problem:
      "Production scrapers were being built as individual artefacts. Each one carried its own conventions, its own validation, its own failure modes. Scaling the number of live retailers meant scaling the number of bespoke things to maintain.",
    whyItMattered:
      "Retail partner onboarding is gated on structured data existing. If producing that data is a per-retailer craft project, the partner count is capped by engineer-hours rather than by demand.",
    assumption:
      "That scraper count and maintenance burden necessarily grow together.",

    constraints: [
      "20+ integrations already live and depending on continuously accurate data.",
      "No freeze — standardisation had to happen while the existing scrapers kept running.",
      "Retailer sites change without notice, so the standard had to absorb change rather than assume stability.",
    ],
    responsibility:
      "I built the production scrapers and defined the shared workflows, tooling and validation the team now builds against.",

    decisions: [
      "Standardise the workflow and validation layer first, before optimising any individual scraper — the shared shape is what makes the rest cheap.",
      "Make validation a required stage rather than a convention, so a scraper that silently produces wrong data fails loudly instead.",
      "Rewrite the worst legacy scraper against the new standard as the proof case, rather than arguing for the standard in the abstract.",
    ],
    pathsExplored: [
      "Incrementally patching the legacy scraper's performance — bounded by its original design, and it kept failing for the same structural reasons.",
      "A framework everyone must adopt at once — too disruptive against live integrations.",
      "A standard plus tooling that made the standard the path of least resistance — adopted without a mandate.",
    ],

    built: [
      "Standardised scraping workflows, tooling and validation used across the team.",
      "Production scrapers generating the structured datasets that power retail partner onboarding.",
      "Maintenance of operating hours, holiday schedules and location data across 20+ live retailer integrations.",
    ],
    metrics: [
      {
        label: "Legacy scraper runtime",
        before: "17 hours",
        after: "3 minutes",
        source: "Résumé, September 2026 revision — DoorDash, Software Engineer",
      },
      {
        label: "Product coverage",
        before: "654 products",
        after: "1,529 products",
        source: "Résumé, September 2026 revision — DoorDash, Software Engineer",
      },
      {
        label: "Scraper failure rate",
        before: "3.9%",
        after: "Zero",
        source: "Résumé, September 2026 revision — DoorDash, Software Engineer",
      },
      {
        label: "Production scrapers delivered",
        before: "Built one by one",
        after: "264, on the multi-agent AI platform I built",
        source: "Résumé, December 2026 revision — DoorDash, Software Engineer",
      },
      {
        label: "Sales recovered",
        before: "SKUs lost to scraping limits",
        after: "$12M+ GOV over 10 months",
        source: "Résumé, December 2026 revision — DoorDash, Software Engineer",
      },
      {
        label: "Retailers",
        before: "Vendor scraping",
        after: "88 covered, 79 launched; all in-house for 2027",
        source: "Résumé, December 2026 revision — DoorDash, Software Engineer",
      },
    ],
    proof: [
      "Re-engineered a legacy scraper from HTML crawling to a direct API: runtime 17 hours to 3 minutes, coverage 654 to 1,529 products, failures 3.9% to zero.",
      "264 production scrapers built on the standard, across 88 retailers: 79 merchant launches, 20K+ stores and 2M+ SKUs.",
      "20+ live retailer integrations kept current on hours, holidays and location data.",
    ],

    learned:
      "The 17-hours-to-3-minutes win got the attention, but taking scraping in-house is what changed the team's ceiling. Optimising one thing is a result; changing how the things get made is a different category.",
    nextQuestion:
      "Where does standardisation start costing more than it saves? Some retailers are strange enough that the standard is friction, and I don't yet have a principled way to spot those early.",

    technologies: ["Python", "Playwright", "Data validation", "SQL"],
    inProgressNote:
      "Internal DoorDash work — no public demo or source. Figures are drawn from my résumé and its September 2026 version.",
    // Round 32: the steps are this project's own `problem`, `decisions` and
    // `proof`, drawn as a before and an after.
    workflow: {
      beforeLabel: "Before — one-off scripts",
      afterLabel: "After — one standard",
      before: [
        { label: "A script per retailer" },
        { label: "Crawl every page" },
        { label: "No shared checks" },
        { label: "17 hours", note: "3.9% failed" },
      ],
      after: [
        { label: "One shared workflow" },
        { label: "Call the retailer's API" },
        { label: "Validation, a required stage" },
        { label: "3 minutes", note: "zero failed" },
      ],
    },
    showcase: {
      big: "264",
      small: "scrapers",
      caption: "ABG, Adidas, AutoZone, Harbor Freight, Oniverse and more.",
      figures: [
        { kind: "count", caption: "264 scrapers across 88 retailers · one dot for ten", total: 264, per: 10 },
        {
          kind: "before-after",
          caption: "One legacy scraper's runtime, to scale",
          before: { label: "HTML crawl · 17 hours", value: 1020 },
          after: { label: "Direct API · 3 minutes", value: 3 },
        },
        {
          kind: "share",
          caption: "Scraper failures",
          before: { label: "3.9%", percent: 3.9 },
          after: { label: "Zero", percent: 0 },
        },
        {
          kind: "before-after",
          caption: "Products it covers",
          before: { label: "HTML crawl · 654", value: 654 },
          after: { label: "Direct API · 1,529", value: 1529 },
        },
      ],
      numbers: [{ value: "$12M+", caption: "GOV recovered over 10 months" }],
      calls: ["Standard first, then speed.", "Validation is a stage, not a habit.", "Rebuild the worst one, as proof."],
    },
  },

  {
    id: "usc-research-collection",
    title: "Three million records, unattended",
    tagline:
      "Research-scale collection of Amazon and Kroger data that had to survive months of unsupervised production running — at a 99.9% success rate.",
    careerEntryId: "usc-scraping",
    status: "shipped",
    featured: true,

    problem:
      "The research needed millions of records gathered over months. Collection had to run unattended against sites actively defending against automated traffic, and a run that quietly degraded halfway through would poison the dataset without anyone noticing.",
    whyItMattered:
      "A months-long collection run that fails at week six doesn't cost you a week — it costs you the whole window, because the data you wanted described a moment that has passed.",
    assumption:
      "That scale here was a throughput problem, solved by running more of everything in parallel.",

    constraints: [
      "Months of continuous unattended operation.",
      "Target sites actively detecting and disrupting automated traffic.",
      "Product and seller relationships form a graph, not a list — naive iteration misses most of it.",
    ],
    responsibility:
      "I designed, built and operated the collection systems, and owned the integrity of the resulting dataset.",

    decisions: [
      "Model collection on human interaction patterns rather than raw request volume, so throughput came from efficiency instead of aggression.",
      "Move the expensive work into the page: DOM manipulation and in-page JavaScript execution instead of round-tripping every step.",
      "Traverse product and seller networks breadth-first, so coverage grew evenly rather than descending into one deep branch.",
    ],
    pathsExplored: [
      "More parallelism against the same per-item cost — increased detection pressure without improving useful throughput.",
      "Naive depth-first traversal — went deep on a narrow slice of the network and missed breadth entirely.",
      "Reducing per-item cost via in-page execution, plus BFS for coverage — this is what held up over months.",
    ],

    built: [
      "Resilient scrapers modelled on human interaction patterns.",
      "An in-page execution path using DOM manipulation and JavaScript to collapse per-item cost.",
      "Breadth-first traversal across product and seller networks for even crawl coverage.",
    ],
    metrics: [
      {
        label: "Records collected",
        before: "—",
        after: "3,000,000+",
        source: "Résumé, December 2026 revision — University of South Carolina, Software Engineer",
      },
      {
        label: "Success rate",
        before: "—",
        after: "99.9% across months-long runs",
        source: "Résumé, December 2026 revision — University of South Carolina, Software Engineer",
      },
      {
        label: "Crawl throughput",
        before: "Baseline",
        after: "95% increase",
        source: "Résumé, December 2026 revision — University of South Carolina, Software Engineer",
      },
    ],
    proof: [
      "3M+ Amazon and Kroger product and seller records generated at a 99.9% success rate across months-long production runs.",
      "95% more crawl throughput from moving work into the page.",
    ],

    learned:
      "Reliability at this duration is a design property, not an operational one. Everything that could drift did drift — and the only defence was assuming that in advance.",
    nextQuestion:
      "What's the right way to detect silent degradation in a long-running collection job, when the output still looks structurally valid?",

    technologies: ["Python", "Selenium", "JavaScript", "DOM", "BFS", "Automation"],
    // Round 32: the steps are this project's own `pathsExplored` and
    // `decisions`, drawn as a before and an after.
    workflow: {
      beforeLabel: "Before — more of everything",
      afterLabel: "After — less work per item",
      before: [
        { label: "More requests in parallel" },
        { label: "More detection pressure" },
        { label: "Depth-first", note: "a narrow slice" },
      ],
      after: [
        { label: "Work inside the page" },
        { label: "Breadth-first over the network" },
        { label: "3,000,000+ records", note: "99.9% success" },
      ],
    },
    showcase: {
      big: "3,000,000+",
      caption: "Amazon and Kroger, breadth-first, unattended, for months.",
      drawing: { kind: "rings" },
      figures: [
        { kind: "share", caption: "Succeeded, across months-long runs", after: { label: "99.9%", percent: 99.9 } },
        {
          kind: "before-after",
          caption: "Crawl throughput, with the work moved into the page",
          before: { label: "Baseline", value: 100 },
          after: { label: "95% increase", value: 195 },
        },
      ],
      calls: ["Efficiency, not aggression.", "Do the work inside the page.", "Breadth before depth."],
    },
  },

  {
    id: "schaeffler-setup-sheets",
    title: "Taking the setup sheet off paper",
    tagline:
      "Replacing a paper manufacturing workflow with a low-code application — and knowing exactly when to escape into real Java.",
    careerEntryId: "schaeffler",
    status: "shipped",
    featured: true,

    problem:
      "Process setup sheets on the shop floor were paper. There was no version history, no access control, and no reuse — every sheet was rewritten from scratch, and the current revision was whichever copy you happened to be holding.",
    whyItMattered:
      "Operators, technicians and engineers all depend on the same sheet meaning the same thing. On paper, they were three people with three copies and no way to know which was current.",
    assumption:
      "That the task was 'digitise the form' — put the paper on a screen.",

    constraints: [
      "A low-code platform (Mendix) as the delivery environment.",
      "Three distinct user groups on the floor with genuinely different permissions and needs.",
      "1M+ legacy records to reconcile, with inconsistent historical data entry.",
      "A fixed co-op term — it had to be in production, not a prototype handover.",
    ],
    responsibility:
      "I built the application and worked directly with the shop-floor users who would live with it.",

    decisions: [
      "Design for version control, role-based access and reusable templates rather than replicating the paper form — the missing structure was the actual problem.",
      "Use the low-code platform for what it's fast at, and drop into custom Java where the platform's model was the bottleneck.",
      "Use Damerau–Levenshtein for legacy record matching, because the historical data's errors were transpositions and typos, not random noise.",
      "Wire in the Jira Issues Collector API so production problems could be reported from inside the tool, at the moment they happened.",
    ],
    pathsExplored: [
      "A pure low-code build with no custom code — hit a ceiling on the parts that determined throughput.",
      "Exact-match reconciliation of legacy records — failed against real historical data entry.",
      "Fuzzy matching tuned for transposition errors — this is what got the legacy data usable.",
    ],

    built: [
      "A low-code application with version control, role-based access control and reusable templates.",
      "Custom Java functions integrated into the low-code platform.",
      "A Damerau–Levenshtein fuzzy-matching pass over 1M+ legacy records.",
      "Jira Issues Collector API integration for real-time production debugging, plus automated Zebra label printing.",
    ],
    metrics: [
      {
        label: "Production throughput",
        before: "Baseline",
        after: "96% increase",
        source: "Résumé — Schaeffler Group, Software Engineer Co-op",
      },
      {
        label: "Legacy records reconciled",
        before: "1,000,000+ unmatched",
        after: "99.9% matching accuracy",
        source: "Résumé — Schaeffler Group, Software Engineer Co-op",
      },
    ],
    proof: [
      "96% increase in production throughput after integrating custom Java functions.",
      "1M+ legacy records fuzzy-matched at 99.9% accuracy.",
      "Deployed to shop-floor operators, technicians and engineers.",
    ],

    learned:
      "The users told me what the real problem was in the first hour, but only because I asked about their day instead of about the form. The paper was never the complaint.",
    nextQuestion:
      "How do you keep a low-code application maintainable once a meaningful share of its behaviour lives in custom code? The escape hatch that made it work is also the thing that makes it harder to hand over.",

    technologies: ["Mendix", "Java", "External APIs", "Damerau–Levenshtein", "Jira API"],
    // Round 32: the steps are this project's own `problem`, `pathsExplored`
    // and `built`, drawn as a before and an after.
    workflow: {
      beforeLabel: "Before — paper",
      afterLabel: "After — the app",
      before: [
        { label: "Paper setup sheets" },
        { label: "No versions, no access control" },
        { label: "Exact-match legacy data", note: "failed" },
      ],
      after: [
        { label: "Templates, versions, roles" },
        { label: "Java where low-code stalled" },
        { label: "1,000,000+ records fuzzy-matched", note: "99.9% accuracy" },
      ],
    },
    showcase: {
      big: "+96%",
      small: "throughput",
      caption: "Low-code, and Java where it stalled.",
      drawing: { kind: "paper", versions: ["v3", "v2", "v1"] },
      figures: [
        {
          kind: "before-after",
          caption: "Production throughput",
          before: { label: "Paper setup sheets", value: 100 },
          after: { label: "96% increase, with my Java", value: 196 },
        },
      ],
      numbers: [{ value: "99.9%", caption: "of 1,000,000+ legacy records matched" }],
      calls: ["Build what paper lacked.", "Escape to Java where it stalls.", "Match typos, not just text."],
    },
  },

  {
    id: "automotive-genai",
    title: "Automotive GenAI capstone",
    tagline:
      "An AI-powered chatbot that recommends real-time vehicle data and generates the navigation links to act on it.",
    careerEntryId: "capstone",
    status: "shipped",
    featured: false,

    problem:
      "Vehicle information is spread across sources and formats, so answering a practical question about a car means assembling the answer yourself from several places.",
    whyItMattered:
      "The gap wasn't information availability — it was that getting from a question to something you could act on took too many steps.",
    assumption: undefined,

    constraints: [
      "A fixed academic term with a team delivering together.",
      "Recommendations had to be grounded in real-time vehicle data, not model recall.",
    ],
    // Sourced from portfolio-v2, which records the capstone role as
    // "Project Manager & Full-stack Developer". Do not put a [NEEDS INPUT]
    // marker in this field: `responsibility` is a required `string`, not a
    // `Maybe<string>`, so `resolved()` does not apply and a marker here
    // renders straight into the page.
    responsibility:
      "Project manager and full-stack developer on the capstone team.",

    decisions: [
      "Ground the chatbot's recommendations in real-time vehicle data rather than relying on the model's own knowledge.",
      "Generate navigation links alongside answers, so the output was actionable rather than just informative.",
    ],
    pathsExplored: [],

    built: [
      "An AI-powered chatbot recommending real-time vehicle data with generated navigation links.",
    ],
    proof: [
      "Delivered as the University of South Carolina senior capstone, May 2025.",
    ],

    learned:
      "Grounding a model in live data is less about the model and more about being strict on what it's allowed to answer from.",
    nextQuestion:
      "How do you communicate to a user which part of an answer came from live data and which came from the model?",

    technologies: ["C#/ASP.NET", "JavaScript/React", "Azure", "AI"],
    demo: {
      label: "Live demo",
      href: "https://fat-tabby-cat.azurewebsites.net/about",
    },
    inProgressNote:
      "Team project — the full case study is still being written up with my specific contributions separated out.",
  },

  /* ---------------------------------------------------------------------- */
  /* Round 18: recovered from `D:\Project\Portfolio-v2`.                     */
  /*                                                                         */
  /* Four builds the content layer never knew about, each with a real screen */
  /* recording in that repo's `src/assets/experience`. Plan C wires the       */
  /* recordings in; this file only records that they exist.                  */
  /*                                                                         */
  /* What is sourced: each title, tagline, role, skills list and link comes  */
  /* from that repo's `src/data/experience.jsx` (a title, a one-line summary, */
  /* a skills list, a role, a course). No per-project date is carried here:  */
  /* the only dates in the content layer are `usc-degree`'s own. The one     */
  /* claim from the owner himself is that the chess project had no class, no */
  /* client and no résumé line behind it. Everything else a field says is a  */
  /* restatement of those, kept short on purpose.                            */
  /* ---------------------------------------------------------------------- */
  /*
   * APPROVED BY THE OWNER, 2026-10-02. The sentences below are judgment, not
   * record, and were drafted for him rather than by him:
   *   chess-minmax         `problem`, `whyItMattered`, `nextQuestion`, and the
   *                        clause "the point being to understand search" in
   *                        `decisions`.
   *   conscea              `whyItMattered`, `learned`, `nextQuestion`.
   *   degreeworks-rebuild  `learned`, `nextQuestion`.
   *   toy-storefront       `nextQuestion`.
   * `learned` on chess-minmax and toy-storefront is a flat restatement of what
   * the old repo says, not a lesson: no lesson from either is on record. He
   * approved them as written; they feed the chat's index through
   * `answer-sources.ts`, so the chat can quote any of them to a visitor.
   */
  {
    id: "chess-minmax",
    recording: "chess",
    recordingDescription: "A desktop chess window: pieces move one turn at a time, each move is highlighted on the board, and the move list grows beside it.",
    title: "Chess and a min-max bot",
    tagline:
      "A chess game and a min-max bot, built from a YouTube video — no class, no client, no résumé line.",
    careerEntryId: "usc-degree",
    status: "shipped",
    featured: false,
    problem: "No class, no client and no résumé line is behind it.",
    whyItMattered: "It is the one thing here that nobody asked me to build.",
    assumption: undefined,
    constraints: ["Followed an existing video."],
    responsibility: "Developer.",
    decisions: [
      "Follow Professor Eddie Sharick's video, the point being to understand search.",
    ],
    pathsExplored: [],
    built: ["A chess game in Pygame.", "A chess bot using the Min-Max strategy."],
    proof: ["Source on GitHub (thienle210303/Chess), and a screen recording."],
    learned:
      "Followed one video to build a chess game and a bot that plays it with Min-Max.",
    nextQuestion:
      "Where does alpha-beta pruning stop helping and the evaluation function become the whole problem?",
    technologies: ["Python", "Pygame", "AI", "Min-Max algorithm"],
    source: {
      label: "github.com/thienle210303/Chess",
      href: "https://github.com/thienle210303/Chess",
    },
  },
  {
    id: "conscea",
    recording: "conscea",
    recordingDescription: "The Conscea web app's Certificate List, Dashboard and Profile pages, opened in turn from its top menu, with empty tables and blank profile fields.",
    title: "Conscea — employee certificates",
    tagline:
      "A business application for managing employee certificates, built with classmates. The website has fully developed functionality; the recording shows only its protocol, due to data privacy.",
    careerEntryId: "usc-degree",
    status: "shipped",
    featured: false,
    problem: "A business application for managing employee certificates.",
    whyItMattered:
      "An expired certificate nobody noticed is a compliance problem, not an admin problem.",
    assumption: undefined,
    constraints: [
      "Built with classmates, in a course on Azure.",
      "The recording shows only the website's protocol, due to data privacy.",
    ],
    responsibility: "Full-stack Developer.",
    decisions: [],
    pathsExplored: [],
    built: [
      "A business application for managing employee certificates, with fully developed functionality.",
    ],
    proof: [
      "Built in a University of South Carolina course on Azure; the recording shows only the website's protocol, due to data privacy.",
    ],
    learned:
      "The constraint that shaped the deliverable was the demo, not the build: deciding what a public recording is allowed to contain is a design decision.",
    nextQuestion:
      "How do you demonstrate a data-heavy application convincingly without exposing any of its data?",
    technologies: ["C#/ASP.NET", "JavaScript/React", "Azure", "AI", "SQL"],
  },
  {
    id: "degreeworks-rebuild",
    recording: "degreework",
    recordingDescription: "A University of South Carolina desktop app: a sign-up form, a course search with a course's details, a semester-by-semester plan and a degree-progress chart.",
    title: "A better version of DegreeWorks",
    tagline:
      "A better version of UofSC DegreeWorks, built with classmates in a software-engineering course.",
    careerEntryId: "usc-degree",
    status: "shipped",
    featured: false,
    problem: "Making a better version of UofSC DegreeWorks.",
    whyItMattered: "A course project, done with classmates.",
    assumption: undefined,
    constraints: [
      "Built with classmates, in a software-engineering course.",
      "A GUI application in Java.",
    ],
    responsibility: "Developer.",
    decisions: [],
    pathsExplored: [],
    built: ["A better version of UofSC DegreeWorks, in Java with JavaFX and Maven."],
    proof: [
      "Source on GitHub, in AlexRishmawi's repository (AlexRishmawi/degreeauditGUI), and a screen recording.",
    ],
    learned:
      "Rebuilding a tool is the fastest way to find out which of its problems are the data's and which are the interface's.",
    nextQuestion:
      "Which of this tool's problems were actually upstream, in how degree requirements are encoded?",
    technologies: ["Java", "JavaFX", "Maven", "OOP", "GUI"],
    source: {
      label: "github.com/AlexRishmawi/degreeauditGUI",
      href: "https://github.com/AlexRishmawi/degreeauditGUI",
    },
  },
  {
    id: "toy-storefront",
    recording: "toys",
    recordingDescription: "The JVToys storefront: its home page, a contact form, product cards and a product pop-up, a cart with quantities and a total, and a sign-in page.",
    title: "A toy storefront",
    tagline: "An e-commerce platform for toy sales, built with a team of three.",
    careerEntryId: "usc-degree",
    status: "shipped",
    featured: false,
    problem: "An e-commerce platform specializing in toy sales.",
    whyItMattered: "A team project in e-commerce, built with a team of three.",
    assumption: undefined,
    constraints: ["A team of three."],
    responsibility: "Full-stack Developer.",
    decisions: [],
    pathsExplored: [],
    built: ["An e-commerce platform for toy sales, built with React, Flask, Chakra UI and MongoDB."],
    proof: ["A screen recording of the platform."],
    learned: "Worked as one of a team of three on an e-commerce platform.",
    nextQuestion:
      "Nothing open. This one is finished, and its interest is historical.",
    technologies: ["JavaScript/React", "Python/Flask", "Chakra UI", "MongoDB"],
  },
] satisfies readonly Project[];

/* -------------------------------------------------------------------------- */
/* Résumé                                                                      */
/* -------------------------------------------------------------------------- */

export const resumeSummary =
  "Software engineer working on retail data at DoorDash. I build automated collection and integration systems, and I'm at my best on problems where the path isn't defined yet — optimising what already exists, or creating a workflow that didn't previously exist. B.S. Computer Science, University of South Carolina, 3.8 GPA.";

export const skillCategories = [
  {
    id: "languages",
    label: "Languages",
    skills: [
      "Python",
      "Rust",
      "Kotlin",
      "Java",
      "TypeScript",
      "JavaScript",
      "C#",
      "C/C++",
      "SQL",
      "HTML/CSS",
    ],
    evidence:
      "Python and JavaScript across all collection work; Kotlin at DoorDash; Rust on TradeCorps; Java at Schaeffler and as a TA; TypeScript on Wordification and this site.",
  },
  {
    id: "data",
    label: "Data & storage",
    skills: ["PostgreSQL", "SQL", "Snowflake", "Databricks", "Spark", "MongoDB", "GraphQL", "Prisma"],
    evidence:
      "GraphQL and Prisma on Wordification; Snowflake, Databricks and relational data throughout the DoorDash retail pipelines.",
  },
  {
    id: "frameworks",
    label: "Frameworks & libraries",
    skills: [
      "React",
      "Next.js",
      "RedwoodJS",
      "ASP.NET",
      "Flask",
      "FastAPI",
      "Selenium",
      "Playwright",
      "PyTorch",
      "Transformers",
    ],
    evidence:
      "Selenium and Playwright across production collection systems; RedwoodJS on Wordification; PyTorch for the DistilBERT fine-tuning project.",
  },
  {
    id: "practices",
    label: "Automation & data extraction",
    skills: [
      "Web scraping at scale",
      "API analysis",
      "Browser automation",
      "Data validation",
      "BFS / graph traversal",
      "Fuzzy matching",
    ],
    evidence:
      "3M+ records at USC; 264 scrapers across 88 retailers at DoorDash; Damerau–Levenshtein matching over 1M+ records at Schaeffler.",
  },
  {
    id: "ai",
    label: "AI-assisted engineering",
    skills: [
      "Claude Code",
      "Codex",
      "Cursor",
      "LLM agents",
      "Agentic workflows",
      "Context engineering",
      "MCP",
      "LLM evaluation",
      "Model fine-tuning",
    ],
    evidence:
      "Multi-agent feasibility workflow at DoorDash; DistilBERT fine-tuning at 92% accuracy.",
  },
  {
    id: "platforms",
    label: "Cloud & platforms",
    skills: ["AWS", "Azure", "Google Cloud", "Docker", "Linux", "REST", "gRPC", "Mendix", "Git/GitHub"],
    evidence:
      "Azure on the capstone and Conscea projects; Mendix throughout the Schaeffler co-op; Docker and gRPC at DoorDash.",
  },
] satisfies readonly SkillCategory[];

export const education = [
  {
    id: "usc",
    institution: "University of South Carolina",
    credential: "B.S. Computer Science — Cybersecurity minor",
    dateRange: "August 2021 — May 2025",
    details: [
      "GPA 3.8",
      "Dean's List, 2021–2025",
      "Magellan Research Award — TRIO, 2024–2025",
      "Webmaster, ACM@USC, 2024",
    ],
  },
] satisfies readonly EducationEntry[];

// Round 21 phase 5: names, issuers and dates read off the certificates
// themselves (`D:\Project\Portfolio-v2\src\assets\certificate`, 2026-10-21).
// The AT&T entry is as it was: no stamp, no image, no date (owner).
export const certifications = [
  {
    id: "att",
    name: "Technology Academy",
    issuer: "AT&T",
    date: undefined,
    ribbon: "tower",
  },
  {
    id: "jpmorgan",
    name: "Software Engineering Virtual Experience",
    issuer: "JPMorgan Chase & Co.",
    via: "Forage",
    date: "February 3, 2023",
    stamp: {
      short: "JPMorgan",
      drawing: "bank",
      image: {
        src: "/media/certificates/jpmorgan.jpg",
        width: 1600,
        height: 1130,
        alt: "JPMorgan Chase & Co. certificate of completion, issued by Forage to Thien Le for the Software Engineering Virtual Experience, February 3rd, 2023.",
      },
    },
  },
  {
    id: "visa",
    name: "Token Service Technology Virtual Experience Program",
    issuer: "Visa",
    via: "Forage",
    date: "February 4, 2023",
    stamp: {
      short: "Visa",
      drawing: "card",
      image: {
        src: "/media/certificates/visa.jpg",
        width: 1600,
        height: 1130,
        alt: "Visa certificate of completion, issued by Forage to Thien Le for the Token Service Technology Virtual Experience Program, February 4th, 2023.",
      },
    },
  },
  {
    id: "hkust-software-engineering",
    name: "Software Engineering Specialization (3 courses)",
    issuer: "HKUST",
    via: "Coursera",
    date: "June 26, 2023",
    stamp: {
      short: "HKUST",
      drawing: "code",
      image: {
        src: "/media/certificates/hkust-software-engineering.jpg",
        width: 1056,
        height: 816,
        alt: "Coursera specialization certificate from HKUST: Software Engineering, three courses, completed June 26, 2023.",
      },
    },
  },
  {
    id: "walmart",
    name: "Advanced Software Engineering Job Simulation",
    issuer: "Walmart Global Tech",
    via: "Forage",
    date: "February 25, 2024",
    stamp: {
      short: "Walmart",
      drawing: "cart",
      image: {
        src: "/media/certificates/walmart.jpg",
        width: 1600,
        height: 1132,
        alt: "Walmart Global Tech certificate of completion, issued by Forage to Thien Le for the Advanced Software Engineering Job Simulation, February 25th, 2024.",
      },
    },
  },
] satisfies readonly Certification[];

export const achievements = [
  // Dates here follow portfolio-v2, not the résumé. Thien confirmed the
  // résumé's PROJECT & COMPETITION dates are wrong for these two events.
  {
    id: "a-cockyhacks",
    title: "Best Design",
    context: "CockyHacks, ACM@USC — MentorHub",
    date: "April 2024",
  },
  {
    id: "a-code-to-give",
    title: "2nd Place",
    context: "Code to Give Hackathon, Morgan Stanley — Food Route",
    date: "April 2023",
  },
  {
    id: "a-magellan",
    title: "Magellan Research Award — TRIO",
    context: "University of South Carolina",
    date: "2024 — 2025",
    ribbon: "compass",
  },
  {
    id: "a-deans",
    title: "Dean's List",
    context: "University of South Carolina",
    date: "2021 — 2025",
    ribbon: "cap",
  },
] satisfies readonly Achievement[];

/* -------------------------------------------------------------------------- */
/* Journey highlights                                                          */
/* -------------------------------------------------------------------------- */

/** The tags that hang from the Journey's oak, in order. Each `entryId` names a
 *  career entry; every figure here must also appear in that entry's `headline`
 *  or `impact`. The two DoorDash halves hang as one ticket. Round 27 (Thien:
 *  "extremely brief, no full sentences"): a label is a few words; the full
 *  story is the entry's Diary page and the chat. */
export const highlights = [
  {
    entryId: "doordash",
    name: "DoorDash",
    value: "17h → 3m",
    measure: "3.9% → 0% error",
    label: "Scraper, rebuilt",
    projectId: "dd-scraper-platform",
  },
  {
    entryId: "doordash",
    name: "DoorDash",
    value: "2 → 25",
    measure: "onboarded merchants/month",
    label: "Agent workflow",
    year: "2026",
    projectId: "dd-feasibility-agent",
  },
  { entryId: "wordification", name: "Wordification", value: "99.9%", label: "Speech QA accuracy" },
  { entryId: "schaeffler", name: "Schaeffler", value: "96%", label: "Throughput, custom Java", projectId: "schaeffler-setup-sheets" },
  { entryId: "usc-scraping", name: "USC research", value: "3M+", label: "Records, unattended", projectId: "usc-research-collection" },
  { entryId: "usc-ta", name: "USC teaching", value: "200+", label: "Students helped" },
] as const satisfies readonly Highlight[];

/* -------------------------------------------------------------------------- */
/* Contact                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Contact's own copy (round 21's postcard board, verbatim). Not indexed by
 * the chat: these lines are generic words that would only cost it precision.
 */
export const contactCopy = {
  greeting: "Xin chào,",
  heading: "say hi.",
  // Round 22 (owner: "catch attention, and brief"): the postcard is two
  // lines, a name and a way back, and then it is my turn.
  lead: "One postcard, two lines, and the next move is mine.",
  /** Beside the two beers, at night. */
  cheer: "Một, hai, ba, dzô!",
  /** Under the bánh tét. Tết stays on Contact all year (owner, 2026-10-18). */
  tet: "bánh tét and hoa mai, for Tết",
  postcard: { greetings: "Greetings from", place: "Taylors, SC" },
  formHeading: "Leave a way to reach you.",
  formNote: "No message needed. I'll write first.",
  fields: { name: "Your name", email: "Email", phone: "or phone", note: "A note, if you like" },
  /** Under the note's lines (round 32: the note is optional). */
  noteHint: "A line or two is plenty.",
  /** Under the email and phone lines, said before they try (round 24): the
   *  pair is one requirement, and the page marks it once with a `*`. The
   *  group's name is for a screen reader; the note is what it describes. */
  pairGroup: "A way to reach you",
  pairNote: "One is enough, both is fine.",
  send: "Send the postcard",
  /** Under the button when sending works (round 23). */
  sendNote: "Goes straight to my inbox.",
  /** Under the button when this build cannot send: said before they try. */
  sendOffNote: "Sending isn't switched on in this build. I'll show you where to write instead.",
  /** The line that confirms a send, beside the postmark's "SENT" stamp. */
  success: "Stamped and sent. It's in my inbox, and I'll write first.",
  /** Inked into the stamp. */
  stamp: "Sent",
  /** Round 24: added under the line above when a thank-you email has been
   *  handed to the mail service (only with `CONTACT_REPLY_FROM` set and an
   *  email given; never for a phone-only lead). */
  thanked: "A thank-you is on its way to your inbox.",
  /** The thank-you email itself. Static on purpose: it never repeats anything
   *  the visitor typed, not even their name, so the form cannot be used to
   *  send a stranger text of the sender's choosing. */
  thanks: {
    subject: "Thanks for the postcard",
    body: "Thanks for the postcard. It reached me, and I'll write first.",
    signoff: "Thien",
  },
  /** Said when the server can't send (no key) and when a send fails. */
  offline: "I can't send this from here, so nothing has left your browser. Write to me directly:",
  failed: "That didn't go through, and the fault is on my side. Nothing was sent; write to me directly:",
  rateLimited: "That's a lot of postcards in a short while. Give it a few minutes, or write to me directly:",
  copyAddress: "Copy my address",
  ask: { heading: "Ask me", note: "I answer from what I've written here." },
} as const;

/* -------------------------------------------------------------------------- */
/* Footer                                                                      */
/* -------------------------------------------------------------------------- */

/** The footer's one quip, owner-chosen (round 20). */
export const footerLine = "Two cats reviewed this code. Both approved." as const;

/**
 * The footer's analytics disclosure, rendered only where `analyticsEnabled()`
 * is true. Plain text, never a link: an outbound link would be the only one
 * in the footer that is not Thien's own.
 */
export const analyticsDisclosure = "Anonymous page counts, no cookies (Vercel)" as const;
