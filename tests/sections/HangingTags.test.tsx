import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import HangingTags, { TAG_LOOKS, TAG_SPOTS } from "@/sections/CareerTree/HangingTags";
import { buildSkills } from "@/lib/skills";
import { journeySpots } from "../../scripts/draw-scenery.mjs";

const links = () => [...document.querySelectorAll<HTMLAnchorElement>("[data-hanging-tags] > ul a")];

describe("HangingTags", () => {
  it("hangs a tag per skill, Next first, in the content's order", () => {
    render(<HangingTags />);
    const list = document.querySelector("[data-hanging-tags] > ul") as HTMLElement;
    expect(list).toHaveAttribute("aria-label", "What I can do");
    const items = [...list.children] as HTMLElement[];
    expect(items.map((li) => li.dataset.skill)).toEqual(buildSkills().map((s) => s.id));
    expect(items.map((li) => li.querySelector("h3")?.textContent)).toEqual(["Next", "Scraping", "Full stack", "Agents", "Models", "Teaching"]);
  });

  it("each tag says its tools, when it took root and where I've used it, and no number", () => {
    render(<HangingTags />);
    const items = [...document.querySelectorAll<HTMLElement>("[data-hanging-tags] > ul > li")];
    items.forEach((li, i) => {
      const skill = buildSkills()[i];
      expect([...li.querySelectorAll("[data-tools] li")].map((t) => t.textContent)).toEqual(skill.tools);
      expect(li.querySelector("[data-date]")?.textContent).toBe(skill.since);
      expect(li.dataset.year).toBe(String(skill.year));
      const stamps = [...li.querySelectorAll<HTMLAnchorElement>("[data-stamps] a")];
      expect(stamps.map((a) => a.getAttribute("href"))).toEqual(skill.stamps.map((s) => s.href));
      // The figures live once, on Work: a tag holds years and names only.
      const words = (li.textContent ?? "").replace(skill.since, "").replace(/\d+D printing/, "");
      expect(words, skill.id).not.toMatch(/\d/);
    });
  });

  it("a stamp that leaves the site says so, and its arrow is decoration", () => {
    render(<HangingTags />);
    for (const a of links()) {
      const arrow = a.querySelector('[aria-hidden="true"]');
      expect(arrow?.textContent).toMatch(/[→↗]/);
      if (a.getAttribute("href")!.startsWith("http")) {
        expect(a).toHaveAttribute("target", "_blank");
        expect(a).toHaveAttribute("rel", "noopener noreferrer");
        expect(a.textContent).toContain("(opens in a new tab)");
      } else {
        expect(a).not.toHaveAttribute("target");
      }
    }
  });

  it("the paper is never the focusable: the stamps are the links", () => {
    render(<HangingTags />);
    for (const el of document.querySelectorAll("[data-manila]")) {
      expect(el.tagName).not.toBe("A");
      expect(el.closest("a")).toBeNull();
      expect(el.hasAttribute("tabindex")).toBe(false);
    }
    expect(links().length).toBe(buildSkills().reduce((n, s) => n + s.stamps.length, 0));
  });

  it("no fixed heights, no nowrap below 1280", () => {
    render(<HangingTags />);
    const root = document.querySelector("[data-hanging-tags] > ul") as HTMLElement;
    for (const el of [root, ...root.querySelectorAll("*")]) {
      const cls = typeof el.className === "string" ? el.className : "";
      expect(cls, cls).not.toMatch(/(^|\s)h-\[|(^|\s)whitespace-nowrap/);
    }
  });

  it("the spots are the generator's", () => {
    const spots = journeySpots();
    expect(spots.map((s) => s.id)).toEqual(buildSkills().map((s) => s.id));
    TAG_SPOTS.forEach((spot, i) => {
      expect(spot.top).toBe(spots[i].top);
      expect(spot.width).toBe(spots[i].width);
      expect(spot.left).toBe(spots[i].x - spot.width / 2);
      // One string or two, each from where it ties on above its own eyelet.
      expect(spot.eyes.map((e) => e.at)).toEqual(spots[i].eyes.map((e) => e.e));
      spot.eyes.forEach((eye, k) => expect(eye.drop).toBeCloseTo(spots[i].top - spots[i].eyes[k].ly, 1));
    });
  });

  it("mixes one string and two, and no two tags look alike", () => {
    const counts = TAG_SPOTS.map((s) => s.eyes.length);
    expect(counts).toContain(1);
    expect(counts).toContain(2);
    expect(new Set(TAG_SPOTS.map((s) => s.tilt)).size).toBe(TAG_SPOTS.length);
    const looks = Object.values(TAG_LOOKS);
    expect(looks).toHaveLength(TAG_SPOTS.length);
    expect(new Set(looks.map((l) => l.kraft)).size).toBe(looks.length);
    // Every string is a string: it leaves its twig or the limb above the tag.
    for (const s of TAG_SPOTS) for (const e of s.eyes) expect(e.drop).toBeGreaterThan(10);
  });

  it("gives each tag its spot in board units, never pixels, and places nothing itself", () => {
    render(<HangingTags />);
    const spots = journeySpots();
    const items = [...document.querySelectorAll<HTMLElement>("[data-hanging-tags] > ul > li")];
    items.forEach((li, i) => {
      const value = (name: string) => li.style.getPropertyValue(name);
      expect(value("--x")).toBe(String(TAG_SPOTS[i].left));
      expect(value("--y")).toBe(String(TAG_SPOTS[i].top));
      expect(value("--w")).toBe(String(TAG_SPOTS[i].width));
      // Each string's share that grows with the board: the limb down to the
      // tag's top. The 18px on down to the eyelet is the paper's own.
      expect(Number(value("--d1"))).toBeCloseTo(spots[i].top - spots[i].eyes[0].ly, 1);
      expect(li.dataset.strings).toBe(String(spots[i].eyes.length));
      expect(value("--tilt")).toBe(`${TAG_SPOTS[i].tilt}deg`);
      // globals.css lays the tags out per band; a utility here would beat it.
      expect(li.className).toBe("");
    });
    for (const el of [document.querySelector("[data-hanging-tags]")!, document.querySelector("[data-hanging-tags] > ul")!]) {
      expect(el.className).toBe("");
    }
  });

  it("the branch is decoration", () => {
    render(<HangingTags />);
    const art = document.querySelectorAll("[data-hanging-tags] [data-scenery]");
    expect(art.length).toBeGreaterThan(0);
    for (const el of art) expect(el.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
