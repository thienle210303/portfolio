import { careerEntries, journey, now, projects } from "@/content/portfolio";
import { SHOWN } from "@/lib/showcase";
import type { SkillId, SkillPlace } from "@/types/portfolio";

/** A stamp on a skill's tag: where it opens, and whether that is off the site. */
export interface SkillStamp {
  readonly label: string;
  readonly href: string;
  readonly external: boolean;
}

export interface ResolvedSkill {
  readonly id: SkillId;
  readonly name: string;
  readonly tools: readonly string[];
  /** The year it took root: the earliest entry it names; Next's is the receipt's. */
  readonly year: number;
  /** What the date stamp says: "since 2022", or "now" for Next. */
  readonly since: string;
  readonly stamps: readonly SkillStamp[];
  /** The entries it names, for the tests and the year. */
  readonly entryIds: readonly string[];
}

const year = (sortKey: string) => Number(sortKey.slice(0, 4));

/** An entry's shown case study when it has one, else its page in the Diary. */
function entryHref(entryId: string): string {
  const shown = SHOWN.find((p) => p.careerEntryId === entryId);
  return shown ? `/work/${shown.id}` : `#journey-entry-${entryId}`;
}

function resolve(place: SkillPlace): SkillStamp & { readonly entryId?: string } {
  if ("entry" in place) {
    if (!careerEntries.some((e) => e.id === place.entry)) throw new Error(`skill names unknown entry "${place.entry}"`);
    return { label: place.label, href: entryHref(place.entry), external: false, entryId: place.entry };
  }
  if ("project" in place) {
    const project = projects.find((p) => p.id === place.project);
    if (!project) throw new Error(`skill names unknown project "${place.project}"`);
    const shown = SHOWN.some((p) => p.id === project.id);
    return {
      label: place.label,
      href: shown ? `/work/${project.id}` : `#work-${project.id}`,
      external: false,
      entryId: project.careerEntryId,
    };
  }
  if ("now" in place) {
    const item = now.items.find((i) => i.id === place.now);
    if (!item?.link) throw new Error(`skill names receipt item "${place.now}" with no link`);
    return { label: place.label, href: item.link.href, external: true };
  }
  return { label: place.label, href: place.href, external: false };
}

/** The oak's tags, in the content's order (Next first). */
export function buildSkills(): readonly ResolvedSkill[] {
  return journey.skills.map((skill) => {
    const places = skill.where.map(resolve);
    const entryIds = places.flatMap((p) => (p.entryId ? [p.entryId] : []));
    const isNext = skill.id === "next";
    const years = entryIds.map((id) => year(careerEntries.find((e) => e.id === id)!.sortKey));
    const took = isNext ? year(now.asOf) : Math.min(...years);
    return {
      id: skill.id,
      name: skill.name,
      tools: skill.tools,
      year: took,
      since: isNext ? "now" : `since ${took}`,
      stamps: places.map(({ label, href, external }) => ({ label, href, external })),
      entryIds,
    };
  });
}

/**
 * The year rail's stops (round 35): the year the oak was planted (the first
 * entry's), then each year a skill took root, oldest first, with what a
 * screen reader hears there.
 */
export function railStops(): readonly { readonly year: number; readonly text: string }[] {
  const skills = buildSkills();
  const planted = Math.min(...careerEntries.map((e) => year(e.sortKey)));
  const years = [...new Set([planted, ...skills.map((s) => s.year)])].sort((a, b) => a - b);
  return years.map((y) => {
    const names = skills.filter((s) => s.year === y).map((s) => s.name);
    return { year: y, text: `${journey.rail} ${y}${names.length ? `: ${names.join(", ")}` : ""}` };
  });
}
