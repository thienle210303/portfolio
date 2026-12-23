import colophon from "@/content/colophon.json";
import { careerEntries, now, profile, projects, work } from "@/content/portfolio";
import { SHOWN } from "@/lib/showcase";
import { resolved, type CareerEntry, type Project } from "@/types/portfolio";

/**
 * Reads a pasted job post and finds what my content backs (round 47).
 *
 * Stricter than the chat's search on purpose. Run a line at a time over ten
 * real posts, `answer()` gave wrong or weak evidence for 19 of 53 lines ("5+
 * years" found the restaurant): a requirement is mostly generic words. So a
 * post is never searched. A word is ringed only when an entry's or a project's
 * own `technologies` names it, or it is one of the few `PHRASES` below, and
 * each ring opens the place it came from. A plain word is not a "no": it only
 * means nothing here is written about it. Nothing scores the post or judges
 * years. It runs in the browser; the post is never sent.
 */

export interface Ring {
  /** What was found, as my content spells it. */
  readonly name: string;
  /** My own words about it. */
  readonly text: string;
  readonly source: string;
  readonly href: string;
  readonly linkLabel: string;
  readonly external?: boolean;
  /** The Work sheet Moon can walk to, when there is one. */
  readonly sheetId?: string;
}

/** A stretch of a line; `ring` is an index into `rings`. */
export interface PostRun {
  readonly text: string;
  readonly ring?: number;
}

export interface PostLine {
  readonly kind: "head" | "bullet" | "text";
  readonly runs: readonly PostRun[];
}

export interface ReadPost {
  readonly lines: readonly PostLine[];
  readonly rings: readonly Ring[];
}

type Found = Omit<Ring, "name">;
interface Rule {
  readonly name: string;
  readonly pattern: RegExp;
  readonly found: Found;
}

const ENTRIES = careerEntries as readonly CareerEntry[];
const PROJECTS = projects as readonly Project[];

/** In `technologies`, but plain words in a job post, or matched by a phrase. */
const TOO_PLAIN = new Set([
  "AI", "API analysis", "APIs", "Automation", "BFS", "DOM", "Data structures", "Data validation", "External APIs", "Fine-tuning", "GUI",
  "HTTP", "Min-Max algorithm", "Multi-agent workflows", "OOP",
]);

/** Other spellings of a tool's own name, as patterns, longest first. */
const SPELLED: Readonly<Record<string, string>> = {
  PostgreSQL: "PostgreSQL|Postgres",
  "Google Cloud": "Google Cloud|GCP",
  HTML: "HTML5|HTML",
  CSS: "CSS3|CSS",
  React: "React\\.js|ReactJS|React(?! Native)",
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole words only: Java is not in JavaScript, SQL is not in NoSQL, C is not C#. */
const whole = (source: string, flags: string) => new RegExp(`(?<![\\w-])(?:${source})(?![\\w#+])`, flags);
/** Tools are matched as they are written: "React" is a tool, "react" is a verb. */
const toolPattern = (name: string) => whole(SPELLED[name] ?? escape(name), "");
/** "Python/Flask" names two tools. */
const toolNames = (technologies: readonly string[]) =>
  technologies.flatMap((t) => t.split("/").map((name) => name.trim())).filter((name) => !TOO_PLAIN.has(name));
const namesTool = (technologies: readonly string[], name: string) => toolNames(technologies).includes(name);

const isShown = (project: Project) => SHOWN.some((shown) => shown.id === project.id);

function atProject(project: Project, text: string, source = project.title): Found {
  const shown = isShown(project);
  return {
    text,
    source,
    href: `#work-${project.id}`,
    linkLabel: `More on this in ${shown ? "Work" : "Diary"}`,
    ...(shown ? { sheetId: project.id } : {}),
  };
}

const roleAt = (entry: CareerEntry) => `${entry.role}, ${entry.organization}`;

function atEntry(entry: CareerEntry, text: string): Found {
  return { text, source: roleAt(entry), href: `#journey-entry-${entry.id}`, linkLabel: "More on this in Diary" };
}

/** A tool at an entry: the sentence of mine that names it when there is one,
 *  else that I used it there, and what the work was. */
function toolAt(entry: CareerEntry, name: string): Found {
  const pattern = toolPattern(name);
  const naming = (lines: readonly string[]) => lines.find((line) => pattern.test(line));
  const here = PROJECTS.filter((p) => p.careerEntryId === entry.id && isShown(p) && namesTool(p.technologies, name));
  const said = here.map((p) => [p, naming(p.built)] as const).find(([, line]) => line);
  const line = said?.[1] ?? naming([...entry.impact, ...(entry.built ?? []), ...(entry.diary?.bullets ?? [])]);
  const text = line ?? [`I used ${name} here.`, resolved(entry.context)].filter(Boolean).join(" ");
  // Moon is sent to a sheet only when the sentence is that work's own.
  const sheet = said?.[0] ?? (line ? undefined : here[0]);
  return sheet ? atProject(sheet, text, roleAt(entry)) : atEntry(entry, text);
}

function toolRules(): Rule[] {
  const found = new Map<string, Found>();
  const add = (name: string, make: () => Found) => {
    if (!found.has(name)) found.set(name, make());
  };
  for (const entry of ENTRIES) for (const name of toolNames(entry.technologies)) add(name, () => toolAt(entry, name));
  for (const project of PROJECTS) {
    for (const name of toolNames(project.technologies)) {
      add(name, () => atProject(project, project.built.find((line) => toolPattern(name).test(line)) ?? `I used ${name} here. ${project.tagline}`));
    }
  }
  // What I am doing now names its tools where a job names its role ("Rust · Python").
  for (const item of now.items) {
    const { link } = item;
    if (!link || item.role === profile.title) continue;
    for (const name of item.role.split(" · ")) {
      add(name, () => ({ text: `${item.role}. ${item.about}`, source: `${item.name}, ${item.status}`, href: link.href, linkLabel: link.label, external: true }));
    }
  }
  return [...found].map(([name, where]) => ({ name, pattern: toolPattern(name), found: where }));
}

/** The one line of mine that starts this way; throws when an edit loses it. */
function mine(lines: readonly string[], start: string): string {
  const line = lines.find((l) => l.startsWith(start));
  if (!line) throw new Error(`job-post: no line starts "${start}"`);
  return line;
}
function entryNamed(id: string): CareerEntry {
  const entry = ENTRIES.find((e) => e.id === id);
  if (!entry) throw new Error(`job-post: no entry "${id}"`);
  return entry;
}
function projectNamed(id: string): Project {
  const project = PROJECTS.find((p) => p.id === id);
  if (!project) throw new Error(`job-post: no project "${id}"`);
  return project;
}
const contextOf = (id: string): Found => atEntry(entryNamed(id), resolved(entryNamed(id).context) ?? "");
const thisSite = (text: string): Found => ({
  text,
  source: work.self.title,
  href: "#work-this-page",
  linkLabel: "More on this in Work",
});

/** What a post asks for in words rather than a tool's name. Each is short
 *  enough to be ringed whole on a 320px screen. */
function phraseRules(): Rule[] {
  const doordash = entryNamed("doordash");
  const wordification = entryNamed("wordification");
  const ta = entryNamed("usc-ta");
  const layers = atEntry(wordification, mine(wordification.impact, "50+ issues resolved"));
  const teaching = atEntry(ta, mine(ta.impact, "Led lab sessions"));
  const { unit, e2e, lighthouse } = colophon;
  const rows: readonly (readonly [string, string, Found])[] = [
    ["computer science", "computer science|cs(?= (?:or related )?degree)", contextOf("usc-degree")],
    [
      "web scraping",
      "web scraping|web scrap(?:er|ers)|scraping|scrapers?|crawlers?|crawling",
      atProject(projectNamed("dd-scraper-platform"), mine(doordash.impact, "Built a multi-agent AI scraping platform"), roleAt(doordash)),
    ],
    [
      "AI agents",
      "multi-agent|agentic|ai agents?|llm agents?|agent (?:systems?|loops?|workflows?)|sub-?agents?",
      atProject(projectNamed("dd-feasibility-agent"), projectNamed("dd-feasibility-agent").tagline),
    ],
    ["AI coding tools", "ai (?:coding|development) (?:tools?|agents?|assistants?)|ai tooling|coding assistants?", toolAt(doordash, "Claude Code")],
    ["full stack", "full[- ]?stack", layers],
    ["frontend", "front[- ]?end", layers],
    ["backend", "back[- ]?end", layers],
    ["data structures", "data structures?", teaching],
    ["algorithms", "algorithms?", teaching],
    ["hackathon", "hackathons?", contextOf("code-to-give")],
    ["fine-tuning", "fine-tuning", contextOf("llm-classifier")],
    ["machine learning", "machine learning", contextOf("llm-classifier")],
    ["data pipelines", "data (?:ingestion|pipelines?)", contextOf("doordash")],
    ["integrations", "(?:api|data|third-party) integrations?", contextOf("doordash")],
    // A vector database is something else, and nothing here is about one.
    ["databases", "(?<!vector )(?:relational )?databases?", toolAt(doordash, "PostgreSQL")],
    ["accessibility", "accessibility", thisSite(`Lighthouse accessibility for this site: ${lighthouse.accessibility}.`)],
    [
      "automated tests",
      "(?:automated|unit) test(?:s|ing)",
      thisSite(`This site has ${(unit.passed + e2e.passed).toLocaleString("en-US")} passing tests, unit and browser.`),
    ],
    ["Next.js", "next\\.js", thisSite("This site is built with Next.js.")],
  ];
  return rows.map(([name, source, found]) => ({ name, pattern: whole(source, "i"), found }));
}

/** Phrases first: where both could match at one place, the longer wins below. */
const RULES: readonly Rule[] = [...phraseRules(), ...toolRules()];

/** Every rule's name and where it points, for the tests. */
export const RING_RULES: readonly Ring[] = RULES.map(({ name, found }) => ({ name, ...found }));

const BULLET = /^\s*(?:[-*•·‣▪◦●–—]|\d+[.)])\s+/;

/** The box takes no more than this, in characters: well past any real post. */
export const POST_MAX = 20_000;

export function readJobPost(post: string): ReadPost {
  const raw = post
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== "");
  const rings: Ring[] = [];
  const taken = new Set<Rule>();

  const lines = raw.map((full, index): PostLine => {
    const bullet = BULLET.test(full);
    const line = full.replace(BULLET, "").trim();
    const next = raw[index + 1];
    const head = !bullet && line.length <= 80 && !/[.,;]$/.test(line) && (index === 0 || (next !== undefined && BULLET.test(next)));

    // Each thing is ringed once, where the post first says it.
    const hits = RULES.filter((rule) => !taken.has(rule))
      .flatMap((rule) => {
        const match = rule.pattern.exec(line);
        return match ? [{ rule, at: match.index, text: match[0] }] : [];
      })
      .sort((a, b) => a.at - b.at || b.text.length - a.text.length);

    const runs: PostRun[] = [];
    let end = 0;
    for (const hit of hits) {
      if (hit.at < end) continue;
      if (hit.at > end) runs.push({ text: line.slice(end, hit.at) });
      runs.push({ text: hit.text, ring: rings.length });
      rings.push({ name: hit.rule.name, ...hit.rule.found });
      taken.add(hit.rule);
      end = hit.at + hit.text.length;
    }
    if (end < line.length) runs.push({ text: line.slice(end) });
    return { kind: bullet ? "bullet" : head ? "head" : "text", runs };
  });

  return { lines, rings };
}
