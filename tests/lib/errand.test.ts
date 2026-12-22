import { describe, expect, it } from "vitest";
import { answer, NOTE_COUNT } from "@/lib/answers";
import { buildDocuments } from "@/lib/answer-corpus";
import { SHOWN } from "@/lib/showcase";
import { errandFirst, errandOf, sameFigure } from "@/sections/Contact/answer-figures";

/** Moon's errand (round 39): which answers can be shown, and what is ringed. */
describe("an answer that knows its sheet", () => {
  it("names a sheet Work shows, exactly when it cites Work", () => {
    const shown = new Set(SHOWN.map((project) => project.id));
    const docs = buildDocuments();
    expect(NOTE_COUNT).toBe(docs.length);
    for (const doc of docs) {
      expect(doc.sheetId !== undefined, doc.text).toBe(doc.sectionId === "work");
      if (doc.sheetId) expect(shown.has(doc.sheetId), doc.text).toBe(true);
    }
    expect(new Set(docs.flatMap((doc) => doc.sheetId ?? []))).toEqual(shown);
  });

  it("reads \"show me\" as asking, not as a subject", () => {
    expect(answer("Show me the production scrapers")).toEqual(answer("the production scrapers"));
    expect(answer("Show me the production scrapers").some((result) => result.sheetId === "dd-scraper-platform")).toBe(true);
  });

  it("gives the last place to an equal passage that can be shown, never to a worse one", () => {
    const question = "the scraper work";
    const kept = answer(question);
    const all = answer(question, 100);
    expect(kept.some((result) => result.sheetId)).toBe(true);
    expect(kept.map((result) => result.score)).toEqual(all.slice(0, 3).map((result) => result.score));
  });

  it("walks from the clipping that quotes the sheet's number, and tapes it first only on a tie", () => {
    const taped = errandFirst(answer("Show me the production scrapers"));
    expect(taped[0]!.text).toContain("264 production scrapers");
    expect(errandOf(taped)).toBe(taped[0]);
    const best = { text: "a", source: "s", score: 2 };
    const shown = { text: "264 scrapers", source: "s", score: 1, sheetId: "dd-scraper-platform" };
    expect(errandFirst([best, shown])).toEqual([best, shown]);
  });

  it("rings a number only when the passage says it, however it is written", () => {
    expect(sameFigure("264 production scrapers across 88 retailers", "264")).toBe(true);
    expect(sameFigure("3M+ records", "3,000,000+")).toBe(true);
    expect(sameFigure("96% increase", "+96%")).toBe(true);
    expect(sameFigure("Legacy scraper runtime: 17 hours → 3 minutes.", "264")).toBe(false);
    expect(sameFigure("96 parts", "+96%")).toBe(false);
    expect(sameFigure("no numbers here", "264")).toBe(false);
  });
});
