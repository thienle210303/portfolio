import { describe, expect, it } from "vitest";
import { careerEntries, journey, now, skillCategories } from "@/content/portfolio";
import { buildSkills, railStops } from "@/lib/skills";

const skills = buildSkills();

describe("the oak's skills (round 35)", () => {
  it("each took root the year of the earliest entry it names; Next is the receipt's", () => {
    for (const skill of skills) {
      if (skill.id === "next") {
        expect(skill.year).toBe(Number(now.asOf.slice(0, 4)));
        expect(skill.since).toBe("now");
        continue;
      }
      const first = Math.min(...skill.entryIds.map((id) => Number(careerEntries.find((e) => e.id === id)!.sortKey.slice(0, 4))));
      expect(skill.year, skill.id).toBe(first);
      expect(skill.since).toBe(`since ${first}`);
    }
  });

  it("every tool is named by one of its entries or by the skill categories", () => {
    const named = (tool: string, ids: readonly string[]) => {
      const t = tool.toLowerCase();
      const words = [
        ...ids.flatMap((id) => careerEntries.find((e) => e.id === id)!.technologies as readonly string[]),
        ...skillCategories.flatMap((c) => c.skills as readonly string[]),
      ].map((w) => w.toLowerCase());
      return words.some((w) => w.includes(t) || t.includes(w));
    };
    for (const skill of skills.filter((s) => s.id !== "next")) {
      expect(skill.tools).toHaveLength(3);
      for (const tool of skill.tools) expect(named(tool, skill.entryIds), `${skill.id}: ${tool}`).toBe(true);
    }
  });

  it("Next's tools are what the receipt and the Diary say I am building", () => {
    const next = skills.find((s) => s.id === "next")!;
    const lines = now.items.map((i) => `${i.name} ${i.line}`.toLowerCase()).join(" ");
    expect(lines).toContain("ai trading agents");
    expect(lines).toContain("3d printing");
    expect(lines).toContain("game");
    expect(next.tools).toEqual(["Games", "AI trading agents", "3D printing"]);
  });

  it("every stamp opens a page that exists: a case study, a Diary page, a live site or this page's sheet", () => {
    for (const skill of skills) {
      for (const stamp of skill.stamps) {
        expect(stamp.href, `${skill.id}: ${stamp.label}`).toMatch(/^(\/work\/[\w-]+|#journey-entry-[\w-]+|#work-[\w-]+|https:\/\/)/);
        expect(stamp.external).toBe(stamp.href.startsWith("https://"));
      }
    }
    // Round 35 polish: three places at most, so no tag is a list.
    for (const skill of skills) expect(skill.stamps.length, skill.id).toBeLessThanOrEqual(3);
    expect(skills.find((s) => s.id === "agents")!.stamps.map((s) => s.href)).toEqual(["/work/dd-feasibility-agent", "#work-this-page"]);
  });

  it("the rail starts where the oak was planted and stops at every year a skill took root", () => {
    const stops = railStops();
    expect(stops[0].year).toBe(Math.min(...careerEntries.map((e) => Number(e.sortKey.slice(0, 4)))));
    expect(stops.map((s) => s.year)).toEqual([...stops.map((s) => s.year)].sort((a, b) => a - b));
    for (const skill of skills) expect(stops.find((s) => s.year === skill.year)!.text).toContain(skill.name);
    expect(stops[0].text).toBe(`${journey.rail} ${stops[0].year}`);
  });
});
