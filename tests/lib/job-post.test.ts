import { describe, expect, it } from "vitest";
import { careerEntries, projects } from "@/content/portfolio";
import { readJobPost, RING_RULES } from "@/lib/job-post";
import { SHOWN } from "@/lib/showcase";

/** The job post reader (round 47): what it rings, and what it leaves alone. */

const POST = `Software Engineer, Data Platform

What you'll need
- A degree in computer science, or the same by experience
- 3+ years of backend work
- Strong Python and SQL
- Web scraping at scale, Playwright or similar
- Docker and Kubernetes

Nice to have
- Go or Rust
- Hands-on work with AI agents`;

const words = (post: string) =>
  readJobPost(post).lines.flatMap((line) => line.runs.filter((run) => run.ring !== undefined).map((run) => run.text));

describe("a job post, read", () => {
  it("rings what my content backs, in the post's order, and keeps every word of the post", () => {
    expect(words(POST)).toEqual([
      "computer science", "backend", "Python", "SQL", "Web scraping", "Playwright", "Docker", "Rust", "AI agents",
    ]);
    const { lines } = readJobPost(POST);
    expect(lines.map((line) => line.runs.map((run) => run.text).join(""))).toEqual(
      POST.split("\n").filter(Boolean).map((line) => line.replace(/^- /, "")),
    );
    expect(lines.map((line) => line.kind).slice(0, 3)).toEqual(["head", "head", "bullet"]);
  });

  it("numbers each run by its own ring", () => {
    const { lines, rings } = readJobPost(POST);
    const runs = lines.flatMap((line) => line.runs).filter((run) => run.ring !== undefined);
    expect(runs.map((run) => run.ring)).toEqual(rings.map((_, i) => i));
    expect(rings[4]).toMatchObject({ name: "web scraping", sheetId: "dd-scraper-platform" });
  });

  it("matches whole names, as they are written", () => {
    expect(words("MySQL, NoSQL, JavaScript")).toEqual(["JavaScript"]);
    expect(words("We react to rust and python")).toEqual([]);
    expect(words("C# and ASP.NET, not C++")).toEqual(["C#", "ASP.NET"]);
    expect(words("Postgres on GCP, HTML5/CSS3")).toEqual(["Postgres", "GCP", "HTML5", "CSS3"]);
    expect(words("React Native")).toEqual([]);
  });

  it("does not take a vector database for a database", () => {
    expect(words("vector databases, embeddings")).toEqual([]);
    expect(words("relational databases")).toEqual(["relational databases"]);
  });

  it("says nothing about years, soft skills or a trade that is not mine", () => {
    expect(words("5+ years of experience\nGreat communication\nA journeyman license\nKubernetes, AWS, RAG and evals")).toEqual([]);
    expect(readJobPost(" \n\n ").lines).toEqual([]);
  });

  it("rings a thing once, where the post first says it", () => {
    expect(words("Python\n- more Python")).toEqual(["Python"]);
  });
});

describe("where a ring leads", () => {
  const ids = new Set([
    ...careerEntries.map((entry) => `#journey-entry-${entry.id}`),
    ...projects.map((project) => `#work-${project.id}`),
    "#work-this-page",
  ]);
  const shown = new Set(SHOWN.map((project) => project.id));

  it.each(RING_RULES.map((ring) => [ring.name, ring] as const))("%s has my words and a real place", (_, ring) => {
    expect(ring.text.trim()).not.toBe("");
    expect(ring.text + ring.source).not.toMatch(/undefined|\[NEEDS/);
    if (ring.external) expect(ring.href).toMatch(/^https:\/\//);
    else expect(ids.has(ring.href), ring.href).toBe(true);
    if (ring.sheetId) {
      expect(shown.has(ring.sheetId)).toBe(true);
      expect(ring.href).toBe(`#work-${ring.sheetId}`);
    }
  });
});
