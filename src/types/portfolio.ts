/**
 * Typed contracts for every piece of content on the site.
 *
 * Rules this file exists to enforce:
 *  - Facts live in `src/content/*`, never inline in JSX.
 *  - Overlapping facts (dates, employers, roles) are declared once and
 *    referenced by id, so the résumé, the Journey and the case studies
 *    cannot drift apart.
 *  - Anything not yet supplied is an explicit `NeedsInput` marker, never
 *    an invented value. Markers are content-authoring metadata; the
 *    rendered UI omits the field or shows a written "in progress" state.
 */

/** A fact that is genuinely missing. Never render this string verbatim. */
export type NeedsInput = `[NEEDS INPUT: ${string}]`;

export function isNeedsInput(value: unknown): value is NeedsInput {
  return typeof value === "string" && value.startsWith("[NEEDS INPUT:");
}

/**
 * A value that may not be known yet. `resolved()` returns `undefined` for
 * unknown values so callers omit rather than print a placeholder.
 */
export type Maybe<T> = T | NeedsInput | undefined;

/**
 * Unwraps a `Maybe`. The `Exclude` in the return type is load-bearing: when a
 * content field currently holds a literal `[NEEDS INPUT: ...]` string, `T` is
 * inferred as that literal and the return type collapses to `undefined`. That
 * makes it a *type error* to render an unsupplied fact, not just a runtime
 * no-op — the marker cannot reach the DOM by accident.
 */
export function resolved<T>(value: Maybe<T>): Exclude<T, NeedsInput> | undefined {
  if (value === undefined) return undefined;
  if (isNeedsInput(value)) return undefined;
  return value as Exclude<T, NeedsInput>;
}

/* -------------------------------------------------------------------------- */
/* Identity                                                                    */
/* -------------------------------------------------------------------------- */

export interface Profile {
  readonly name: string;
  readonly shortName: string;
  readonly monogram: string;
  /** e.g. "Software Engineer" — the professional title, not a slogan. */
  readonly title: string;
  /** What I work on, a few words: the hero's name line, after my name and
   *  title (round 32). */
  readonly specialty: string;
  /** The single positioning sentence the whole site hangs from. Rendered as
   *  the lead of About in the hero's identity column (`HeroIdentity.tsx`),
   *  and used as the page's meta description and on the social card. */
  readonly positioning: string;
  /** One supporting sentence naming the actual focus areas. */
  readonly focus: string;
  /** The recurring philosophy line. */
  readonly philosophy: string;
  /** His motto, the stamp on the hero's field tag (upper-cased by CSS only). */
  readonly motto: string;
  /** Hero headline. */
  readonly headline: string;
  /** A short personal introduction. Rendered nowhere since round 20 Phase 3;
   *  each paragraph is indexed by the chat corpus with no section citation. */
  readonly about: readonly string[];
  readonly email: string;
  readonly location: Maybe<string>;
  readonly availability: Maybe<string>;
  /** Path under /public to a real resume PDF, or undefined if none exists. */
  readonly resumePdf: string | undefined;
  readonly resumePdfLabel: string;
}

/**
 * The one geographic fact the origin story may draw on. Every other place
 * that touches the story — captions, the player's flight label — computes from career entries or from this
 * block, never from a second, independently-typed place name.
 */
export interface Origin {
  readonly from: string;
  readonly to: string;
  readonly arrived: string;
  readonly arrivedYear: number;
  /** ISO date. The only birth date on the site. */
  readonly born: string;
  /** `YYYY-MM` — the machine-readable twin of `arrived`. `arrived` is prose a
   *  visitor reads; this is what arithmetic uses. `arrivedOnAgreesWithArrived()`
   *  asserts they never drift apart. */
  readonly arrivedOn: string;
  /** He did not arrive alone. One boolean, because the alternative is a
   *  sentence this file would be inventing. */
  readonly withFamily: boolean;
  /** His own description of the English he landed with, condensed from his
   *  words and nobody else's. */
  readonly english: string;
}

/**
 * One of the two cats who live on this page — real animals, named by their
 * owner on 2026-09-02, which is why `authoredOn` is here: this is the one
 * record on the site whose provenance is "he told me", with no document
 * behind it.
 */
export interface Companion {
  readonly id: string;
  readonly name: string;
  /** What she looks like, in the drawing's own terms. */
  readonly coat: string;
  /** What she does, which is also which of the two drawn cats she is. */
  readonly habit: string;
  /** ISO date the owner authored this. */
  readonly authoredOn: string;
  /** Whose cat this is. The site implied they were his through round 17;
   *  they are his girlfriend's. One field, because the alternative is the
   *  resolver composing a sentence about a relationship nobody authored. */
  readonly belongsTo: string;
}

/** The hero's authored lines (`hero` in the content layer). */
export interface HeroCopy {
  /** Shown only from 1024, where the line runs between two poles. */
  readonly hintLine: string;
  readonly hint: string;
  /** Follows `profile.positioning` in the hero's body. */
  readonly invitation: string;
  /** A few words on each chapter's front, under its place (round 30). The
   *  receipt has none: its front is what I am doing now (`now`). */
  readonly chapterFronts: {
    readonly origin: string;
    readonly "eastside-high": string;
    readonly "usc-degree": string;
  };
  /** The Taylors line is the entry's own `headline`, so it is not here. */
  readonly chapterLines: {
    readonly origin: string;
    readonly "usc-degree": string;
    readonly doordash: string;
  };
  readonly fieldTag: {
    readonly number: string;
    readonly aside: string;
    readonly habitat: string;
    readonly formerly: string;
    readonly companionsLead: string;
    readonly status: string;
    readonly linkLabel: string;
  };
  readonly vignette: { readonly morning: string; readonly evening: string };
  /** The off-duty cat's caption is `${name}, ${offDuty}`. */
  readonly offDuty: string;
}

export type SocialPlatform = "GitHub" | "LinkedIn" | "Email";

export interface SocialLink {
  readonly id: string;
  readonly platform: SocialPlatform;
  readonly label: string;
  /** Human-readable handle, shown instead of a bare URL. */
  readonly handle: string;
  readonly href: string;
  readonly external: boolean;
}

export interface NavItem {
  readonly id: string;
  /** Matches the `id` attribute of the corresponding <section>. */
  readonly sectionId: string;
  readonly label: string;
}

/* -------------------------------------------------------------------------- */
/* Work                                                                        */
/* -------------------------------------------------------------------------- */

export type ProjectStatus = "shipped" | "in-progress" | "archived";

export interface MetricComparison {
  readonly label: string;
  readonly before: string;
  readonly after: string;
  /** Where the number comes from, so a reader can weigh it. */
  readonly source: string;
}

export interface WorkflowDiagramStep {
  readonly label: string;
  readonly note?: string;
}

/** A before/after workflow, only populated when real information exists. */
export interface WorkflowDiagram {
  readonly beforeLabel: string;
  readonly afterLabel: string;
  readonly before: readonly WorkflowDiagramStep[];
  readonly after: readonly WorkflowDiagramStep[];
}

export interface ProjectLink {
  readonly label: string;
  readonly href: string;
}

/**
 * A share of a whole, drawn as a notch in a bar (round 32): 3.9% of runs
 * failed, 99.9% succeeded. `before` is left out where there was none.
 */
export interface ShareFigure {
  readonly kind: "share";
  readonly caption: string;
  readonly before?: { readonly label: string; readonly percent: number };
  readonly after: { readonly label: string; readonly percent: number };
}

/** A case study's drawings: the Diary's own kinds, and a share. */
export type ShowFigure = DiaryFigure | ShareFigure;

/**
 * The diagram that opens a case study's card and page (round 32), drawn by
 * `src/sections/Work/Exhibit.tsx` from these few words: four strategies
 * running at once into a verdict, a network walked ring by ring, a stack of
 * paper turned into versions. Illustration, not data: it holds no figure.
 */
export type ExhibitDrawing =
  | {
      readonly kind: "agents";
      /** The old way, under the days it took. */
      readonly before: string;
      readonly lanes: readonly string[];
      readonly verdict: string;
    }
  | { readonly kind: "rings" }
  | { readonly kind: "paper"; readonly versions: readonly string[] };

/**
 * How a case study is shown, not told (round 32; Thien: "I want to show case
 * instead of bunch of text… Nobody is read it"). The Work section's card is
 * the drawing, `big` and `caption`; the page adds the rest. Every figure in a
 * string here, and every number a figure draws, is also in the project's own
 * `metrics` or `proof`, or its entry's `impact` (`tests/lib/showcase.test.ts`).
 */
export interface Showcase {
  /** The one number, and the word or two beside it. */
  readonly big: string;
  readonly small?: string;
  /** One line, a few words. */
  readonly caption: string;
  /** Opens the card and the page; without one, the card opens on its first
   *  two figures. */
  readonly drawing?: ExhibitDrawing;
  /** Arithmetic on the project's own numbers. The card shows the first one
   *  after a drawing, or the first two. */
  readonly figures: readonly ShowFigure[];
  /** Big numbers for the page that have no drawing. */
  readonly numbers?: readonly { readonly value: string; readonly caption: string }[];
  /** Three of my calls, a few words each: the page's notes. */
  readonly calls: readonly [string, string, string];
}

/**
 * A case study. Every narrative field maps onto the site-wide arc:
 * Problem -> Constraint -> Decision -> Build -> Proof -> Lesson.
 */
export interface Project {
  readonly id: string;
  readonly title: string;
  /** Short line used on the recruiter-facing card. */
  readonly tagline: string;
  /** id in `careerEntries` supplying org + dates. Prevents date drift. */
  readonly careerEntryId: string;
  readonly status: ProjectStatus;
  readonly featured: boolean;

  /* Problem */
  readonly problem: string;
  readonly whyItMattered: string;
  readonly assumption: Maybe<string>;

  /* Constraint */
  readonly constraints: readonly string[];
  readonly responsibility: string;

  /* Decision */
  readonly decisions: readonly string[];
  readonly pathsExplored: readonly string[];
  readonly whatFailed?: string;
  readonly failureLesson?: string;

  /* Build */
  readonly built: readonly string[];
  readonly workflow?: WorkflowDiagram;

  /* Proof */
  readonly proof: readonly string[];
  readonly metrics?: readonly MetricComparison[];

  /* Lesson */
  readonly learned: string;
  readonly nextQuestion: string;

  readonly technologies: readonly string[];
  readonly demo?: ProjectLink;
  readonly source?: ProjectLink;
  /** Media id: `public/media/<id>.mp4` and `<id>.jpg`. Loaded only on request. */
  readonly recording?: string;
  /** One plain sentence of what the recording visibly shows: its text alternative (WCAG 1.2.1). Required when `recording` is set. */
  readonly recordingDescription?: string;
  /** Set when the deep dive is deliberately not yet written out. */
  readonly inProgressNote?: string;
  /** Round 32: how the Work section and `/work/<id>` show it. Required on a
   *  `featured` project (`tests/lib/showcase.test.ts`). */
  readonly showcase?: Showcase;
}

/* -------------------------------------------------------------------------- */
/* Career                                                                      */
/* -------------------------------------------------------------------------- */

export type CareerEntryType = "work" | "learning" | "milestone";

export interface CareerEntry {
  readonly id: string;
  readonly type: CareerEntryType;
  /** Human-readable range, e.g. "October 2025 — Present". */
  readonly dateRange: string;
  /** ISO-ish sort key: YYYY-MM. Descending sort is applied at render time. */
  readonly sortKey: string;
  /** `YYYY-MM`, or `undefined` for an entry that is still running. The
   *  machine-readable end of `dateRange`, added in round 18 so overlap can be
   *  computed rather than eyeballed — the owner held three roles and a degree
   *  at once in 2024, and a tree that draws that as a sequence is telling the
   *  wrong story about the most impressive year in the record. */
  readonly endSortKey?: string;
  readonly role: string;
  readonly organization: string;
  /** One line under the Journey branch label, at most 12 words (`docs/voice.md`
   *  rule 4). Required on every drawn entry, never indexed by the chat, and it
   *  holds a figure only if the same entry's `impact`, `context` or `built`
   *  holds it. */
  readonly headline?: string;
  readonly locationOrMode: Maybe<string>;
  readonly context: string;
  readonly responsibilities: readonly string[];
  readonly built: readonly string[];
  readonly impact: readonly string[];
  readonly learned: Maybe<string>;
  readonly technologies: readonly string[];
  readonly link?: ProjectLink;
  /** Same contract as `Project.recording`: `public/media/<id>.mp4` and `.jpg`, loaded only on request. */
  readonly recording?: string;
  /** Same contract as `Project.recordingDescription`: required when `recording` is set. */
  readonly recordingDescription?: string;
  /** One of the five pressed on the Record's left page. An editorial call,
   *  never computed (spec §5); `tests/lib/record.test.ts` holds it to five. */
  readonly featured?: true;
  /** The award's own image, opened from the entry's Diary page. */
  readonly award?: RecordImage;
  /** What the entry's Diary page adds to the facts above (round 23). Not
   *  indexed by the chat. */
  readonly diary?: DiaryNotes;
}

/**
 * The Diary's own notes on an entry. An entry with `bullets` has a page to
 * itself; one without shares a page with the others in its chapter that have
 * little to say (`diaryPages()` in `src/lib/record.ts`).
 *
 * Every figure in `bullets`, `highlight` and the figure's labels must also be
 * in the entry's own `impact`, `context` or `headline`
 * (`tests/lib/record.test.ts`), the rule `highlights` already follows.
 */
export interface DiaryNotes {
  /** The page's one or two sentences, when the entry's `context` is not them. */
  readonly blurb?: string;
  /** Two to four short lines of what happened. */
  readonly bullets?: readonly string[];
  /** One highlighted figure, for an entry the oak does not hang a tag for
   *  (the oak's own `highlights` entry wins when there is one). */
  readonly highlight?: { readonly value: string; readonly label: string };
  /** A small chart of the work, drawn from this data. */
  readonly figure?: DiaryFigure;
  /** A line for the sticky note. Drafted from facts already in the content
   *  layer; each is marked as a draft until the owner approves it. */
  readonly funFact?: string;
}

/** A drawing under `public/scenery/` that a Diary page can hold. */
export type DiaryDrawingName = "diary-selftaught" | "diary-cap" | "diary-podium";

export type DiaryFigure =
  /** Two bars. `value` is only the bar's relative length; the label is what
   *  the reader reads, and carries the figure. */
  | {
      readonly kind: "before-after";
      readonly caption: string;
      readonly before: { readonly label: string; readonly value: number };
      readonly after: { readonly label: string; readonly value: number };
    }
  /** Marks for a count: dots (`per` set, or twelve or fewer), else tally
   *  gates of five. */
  | { readonly kind: "count"; readonly caption: string; readonly total: number; readonly per?: number }
  | { readonly kind: "drawing"; readonly caption: string; readonly name: DiaryDrawingName };

/** A certificate or award image under `public/media/certificates/`, shown in a
 *  dialog only when asked for. `width`/`height` are the file's own. */
export interface RecordImage {
  readonly src: `/media/certificates/${string}.jpg`;
  readonly width: number;
  readonly height: number;
  /** What the image visibly says. */
  readonly alt: string;
}

/* -------------------------------------------------------------------------- */
/* Resume                                                                      */
/* -------------------------------------------------------------------------- */

export type ResumeDepth = "quick-scan" | "deep-dive";

export interface SkillCategory {
  readonly id: string;
  readonly label: string;
  readonly skills: readonly string[];
  /** Where these show up in real work. No proficiency percentages, ever. */
  readonly evidence: string;
}

export interface EducationEntry {
  readonly id: string;
  readonly institution: string;
  readonly credential: string;
  readonly dateRange: string;
  readonly details: readonly string[];
}

export interface Certification {
  readonly id: string;
  readonly name: string;
  readonly issuer: string;
  /** The platform it was issued through, when not the issuer itself. */
  readonly via?: string;
  readonly date: Maybe<string>;
  /** A postage stamp on the Diary. Only a certificate with an image has one. */
  readonly stamp?: {
    /** The issuer's short name, set large on the stamp. */
    readonly short: string;
    /** A line drawing of what the certificate was about, from
     *  `public/scenery/` (`stamp-<drawing>.svg`): a bank's columns, a card
     *  with a key, code brackets and a gear, a shopping cart. */
    readonly drawing: "bank" | "card" | "code" | "cart";
    readonly image: RecordImage;
  };
  /** With no stamp, its rosette's drawing on the album (`ribbon-<drawing>.svg`). */
  readonly ribbon?: RibbonDrawing;
}

export interface Achievement {
  readonly id: string;
  readonly title: string;
  readonly context: string;
  readonly date: Maybe<string>;
  readonly note?: string;
  /** With no scan, its rosette's drawing on the album (`ribbon-<drawing>.svg`). */
  readonly ribbon?: RibbonDrawing;
}

/** A rosette's drawing (round 37): a mortarboard, a compass, a radio tower. */
export type RibbonDrawing = "cap" | "compass" | "tower";

/* -------------------------------------------------------------------------- */
/* Code highlighting                                                           */
/* -------------------------------------------------------------------------- */

/** Token kinds for the hand-rolled, colour-independent highlighter. */
export type CodeTokenKind =
  | "plain"
  | "keyword"
  | "identifier"
  | "property"
  | "string"
  | "punctuation"
  | "comment";

/** One half of a tag on the Journey's oak. `name` is the tag's short name (the
 *  board's); `measure` the mono line under the value; `year` only when the
 *  figure belongs to a later year than the entry's start. Consecutive halves of
 *  one entry hang as one ticket. `projectId` sends the half to that case study
 *  instead of the entry's row (the case study renders inside the row). `value`,
 *  `measure` and `label` may hold a figure only if the entry's `headline` or
 *  `impact` holds it too (`tests/lib/highlights.test.ts`). */
export interface Highlight {
  readonly entryId: string;
  readonly name: string;
  readonly value: string;
  readonly label: string;
  readonly measure?: string;
  readonly year?: string;
  readonly projectId?: string;
}

/** The Diary's authored lines (`record` in the content layer: the section's
 *  id is `record` still). Not indexed. */
export interface RecordCopy {
  /** The section's visible name. */
  readonly name: string;
  readonly pressed: { readonly heading: string; readonly lead: string; readonly slice: string };
  /** `continued` heads the contents' second page, where the page is narrow (round 38). */
  readonly contents: { readonly heading: string; readonly note: string; readonly continued: string };
  readonly certificates: string;
  /** Round 37: the album section's words (`#certificates`). */
  readonly album: {
    readonly heading: string;
    readonly lead: string;
    /** The Diary's stamps page's link up to the album. */
    readonly link: string;
  };
  /** The sticky note's label. */
  readonly funFactLabel: string;
  /** The book's accessible name, and the index tabs'. */
  readonly bookLabel: string;
  readonly tabsLabel: string;
  readonly vignette: { readonly morning: string; readonly evening: string };
}

/** The Journey's authored lines (`journey` in the content layer). Not indexed. */
/** The skills the oak's tags name (round 35). Each paper and ink drawing is
 *  keyed by `id`. */
export type SkillId = "next" | "scraping" | "fullstack" | "agents" | "models" | "teaching";

/**
 * Where I've used a skill, as a stamp on its tag: an entry (its case study
 * when it has a shown one, else its Diary page), a project (likewise), a
 * receipt item's live site, or a link on this page.
 */
export type SkillPlace = { readonly label: string } & (
  | { readonly entry: string }
  | { readonly project: string }
  | { readonly now: string }
  | { readonly href: `#${string}` }
);

export interface SkillTag {
  readonly id: SkillId;
  /** One or two words. */
  readonly name: string;
  /** Three, each named by one of its entries or by `skillCategories`. */
  readonly tools: readonly string[];
  readonly where: readonly SkillPlace[];
}

export interface JourneyCopy {
  readonly heading: string;
  readonly lead: string;
  readonly watch: string;
  /** The same button while the show plays: it ends the show. */
  readonly skip: string;
  readonly tagsLabel: string;
  /** The year rail's name, before its year: "The oak in 2023". */
  readonly rail: string;
  /** The rail's own name, said once before its value: "The oak's years". */
  readonly railLabel: string;
  /** The oak's tags (round 35): a skill each, Next first. */
  readonly skills: readonly SkillTag[];
  readonly vignette: { readonly morning: string; readonly evening: string };
  /** Bé Nhi on the oak's swing; the same drawing walks with mini-Thien. */
  readonly swing: {
    readonly name: string;
    /** What pressing her does, after her name: "Bé Nhi, change her mood". */
    readonly action: string;
    readonly moods: Readonly<Record<NhiMood, { readonly says: string; readonly is: string }>>;
  };
}

/**
 * What I am doing now (round 30): line items on the hero's receipt, the last
 * chapter on the line (round 27 had them as seedlings in a crate on the oak).
 * No figure on any: nothing there is measured yet. Oldest first.
 */
export interface NowItem {
  readonly id: string;
  readonly name: string;
  /** One or two words, the receipt's price column: "building", "scraping". */
  readonly status: string;
  /** Two or three words, never a sentence. */
  readonly line: string;
  /** Round 46: what it is, in one sentence of 14 words at most, on its ticket. */
  readonly about: string;
  /** Round 36: the ticket's role or stack, a few words: "Rust · Python". */
  readonly role: string;
  /** "YYYY-MM": when it started (the ticket's "Oct 2025 –"). */
  readonly since: string;
  readonly link?: { readonly href: string; readonly label: string };
  /** A shown case study's id: the ticket links to its sheet on Work. */
  readonly project?: string;
}
export interface NowCopy {
  /** "YYYY-MM": when the list was last true (the chat's source line). */
  readonly asOf: string;
  /** The receipt's title, and the list's accessible name. */
  readonly label: string;
  readonly items: readonly NowItem[];
}

/** The Work section's and the case pages' authored lines (round 32). Not
 *  indexed by the chat. */
export interface WorkCopy {
  /** Round 36: Work opens with what I am doing now, tickets on the pass. */
  readonly now: {
    readonly heading: string;
    readonly lead: string;
    /** A ticket's number: "No. {n}". */
    readonly no: string;
    /** A ticket's link to its case study's sheet below. */
    readonly see: string;
    /** A ticket with nowhere to go yet. */
    readonly none: string;
    /** The hero receipt's back: its one link, down to the tickets. */
    readonly pointer: string;
  };
  readonly heading: string;
  /** Under the heading, in my italic: what pressing a sheet does. */
  readonly lead: string;
  /** The link's visible cue on each sheet. */
  readonly more: string;
  /** A page's way back to the section. */
  readonly back: string;
  /** Over the neighbours' titles at a page's foot. */
  readonly previous: string;
  readonly next: string;
  /** "2 of 4": a sheet's place among the case studies. */
  readonly sheetOf: string;
  /** The heading over a page's before/after workflow. */
  readonly how: string;
  /** The notes' label: three of my calls. */
  readonly calls: string;
  /** The closed disclosure holding the whole write-up. */
  readonly long: string;
  /** The write-up's section labels, in the type's own order. */
  readonly parts: {
    readonly problem: string;
    readonly assumption: string;
    readonly constraints: string;
    readonly decisions: string;
    readonly paths: string;
    readonly failed: string;
    readonly lesson: string;
    readonly built: string;
    readonly proof: string;
    readonly learned: string;
    readonly next: string;
    readonly tools: string;
  };
  /** Round 34: the fifth sheet, about this page. Its numbers are
   *  `src/content/colophon.json` (`pnpm colophon`); these are only words. */
  readonly self: {
    readonly place: string;
    /** The title block's right cell, where a case study says "2 of 4". */
    readonly tag: string;
    readonly title: string;
    readonly href: string;
    readonly caption: string;
    readonly more: string;
    readonly slice: string;
    /** "{weeks}" is the slice's ring count. */
    readonly commits: string;
    readonly tests: string;
    readonly pass: string;
    readonly failed: string;
    readonly widths: string;
    readonly themes: string;
    readonly lighthouse: string;
    /** The four scores' names, read aloud only, in Lighthouse's order. */
    readonly scores: readonly [string, string, string, string];
    readonly phone: string;
    readonly shift: string;
    readonly js: string;
    /** "{checked}" and "{lighthouse}" are dates. */
    readonly checked: string;
  };
  /** Round 34: a case page's lead drawing that runs, step by step. */
  readonly run: {
    readonly go: string;
    readonly back: string;
    readonly next: string;
    /** The steps' list, read aloud. */
    readonly steps: string;
    readonly sign: string;
    readonly signNote: string;
  };
}

/** Bé Nhi's faces (`MiniNhi.tsx`), each from a photo of her. */
export type NhiMood = "pout" | "grin" | "huh" | "sleepy" | "hug";
