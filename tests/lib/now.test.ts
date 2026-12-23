import { describe, expect, it } from "vitest";
import { now } from "@/content/portfolio";
import { answer } from "@/lib/answers";
import { nowAsOfLabel, tillCode } from "@/lib/now";

describe("what I am doing now (round 30: the hero's receipt)", () => {
  it("is brief: a few words a line, no sentence, no figure", () => {
    for (const item of now.items) {
      expect(item.line.split(/\s+/).length, item.line).toBeLessThanOrEqual(3);
      expect(item.line).not.toMatch(/[.!?]$/);
      expect(`${item.name} ${item.line}`).not.toMatch(/\d+\s*(%|→|M\+)/);
    }
  });

  it("says what each one is in one short sentence on its ticket (round 46)", () => {
    for (const item of now.items) {
      expect(item.about, item.id).toMatch(/^[A-Z][^.!?—]+\.$/);
      expect(item.about.split(/\s+/).length, item.about).toBeLessThanOrEqual(16);
    }
  });

  it("dates itself for the chat", () => {
    expect(nowAsOfLabel("2026-11")).toBe("Nov 2026");
    expect(() => nowAsOfLabel("Nov 2026")).toThrow();
  });

  it("the chat answers what I am doing now, citing the receipt", () => {
    const texts = now.items.map((item) => `${item.name}, ${item.status}: ${item.line}`);
    for (const question of ["What are you doing lately?", "Tell me about TradeCorps"]) {
      const [top] = answer(question);
      expect(top?.sectionId, question).toBe("about");
      expect(texts, question).toContain(top?.text);
    }
  });
});

describe("tillCode (round 37)", () => {
  it("gives every now item a code of six letters at most, and refuses an unknown status", () => {
    for (const item of now.items) expect(tillCode(item.status)).toMatch(/^[A-Z]{1,6}$/);
    expect(() => tillCode("napping")).toThrow(/napping/);
  });
});
