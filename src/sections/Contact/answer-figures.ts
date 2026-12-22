/**
 * The measured values in an answer's passage, found rather than authored
 * (round 24): the chat sets them in `--accent` mono, because numbers beat
 * adjectives, and nothing in the content layer marks them up. Imported only by
 * `AskThisSite.tsx`, so it rides in the chat's lazy chunk.
 *
 * A figure is digits with what makes them a measurement: a magnitude or a
 * plus (`3M+`, `30+`), a percentage (`99.9%`, `3.9%`), a time unit, attached
 * or spelled out (`17h`, `3 minutes`, `1 hour`), or plain digits (`654`,
 * `1,529`). Two figures joined by an arrow or "to" are one run (`17 hours →
 * 3 minutes`, `654 to 1,529`, `2 to 25`), so a before and after reads as one
 * measurement.
 *
 * Not figures: a bare year (`December 2018`: a date, not a measurement),
 * ordinals (`2nd`), and digits glued to letters (`v16`, `H2O`). Number
 * words (`three`, `fifteen`) are prose and stay prose.
 */

import type { Answer } from "@/lib/answers";
import { shownProject } from "@/lib/showcase";

export interface TextRun {
  readonly text: string;
  readonly figure: boolean;
}

const NUMBER = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?`;
const SUFFIX = String.raw`(?:[KMB]\+?|\+|%|×|ms|h|m|s|x)?`;
const UNIT = String.raw`(?:\s(?:hours?|minutes?|seconds?|days?|weeks?|months?|years?)(?!\p{L}))?`;
/** One figure: never preceded by a letter, digit or decimal point, never
 *  followed by a letter or digit (so `2nd` and `v16` fall out). */
const FIGURE = String.raw`(?<![\p{L}\d.,])${NUMBER}${SUFFIX}(?![\p{L}\d])${UNIT}`;
const JOIN = String.raw`(?:\s*(?:→|->)\s*|\s+to\s+)(?:(?:under|over|about)\s+)?`;
const RUN = new RegExp(`${FIGURE}(?:${JOIN}${FIGURE})?`, "giu");

const BARE_YEAR = /^(?:19|20)\d{2}s?$/;
const DIGITS = /\d\S*/gu;

/** A match is a date, not a measurement, when any number in it is a bare
 *  year or a decade: `2018`, `2021 to 2025`, `1990s`. */
function isDate(match: string): boolean {
  return (match.match(DIGITS) ?? []).some((token) => BARE_YEAR.test(token));
}

/** The passage cut into prose and figure runs, in order; joined, the runs
 *  are the passage exactly. */
export function figureRuns(text: string): readonly TextRun[] {
  const runs: TextRun[] = [];
  let last = 0;
  for (const match of text.matchAll(RUN)) {
    const value = match[0];
    const start = match.index ?? 0;
    if (isDate(value)) continue;
    if (start > last) runs.push({ text: text.slice(last, start), figure: false });
    runs.push({ text: value, figure: true });
    last = start + value.length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), figure: false });
  return runs;
}

const SCALE: Record<string, number> = { K: 1e3, M: 1e6, B: 1e9 };

/** The numbers in a text as values: `3M+` and `3,000,000+` are both 3000000,
 *  `+96%` and `96%` both `96%`. */
function values(text: string): readonly string[] {
  return figureRuns(text)
    .filter((run) => run.figure)
    .flatMap((run) => [...run.text.matchAll(/([\d.,]*\d)([KMB]?)(%?)/gi)])
    .map(([, digits, scale, percent]) => `${Number(digits!.replaceAll(",", "")) * (SCALE[scale!.toUpperCase()] ?? 1)}${percent}`);
}

/** Whether `passage` quotes the number written as `figure` (round 39: only a
 *  number the clipping itself says is ringed on its sheet). */
export function sameFigure(passage: string, figure: string): boolean {
  const said = new Set(values(passage));
  return values(figure).some((value) => said.has(value));
}

/** The one clipping Moon can walk you from: one whose sheet's number it
 *  quotes, else any with a sheet. */
export function errandOf<T extends { readonly text: string; readonly sheetId?: string }>(results: readonly T[]): T | undefined {
  const shown = results.filter((result) => result.sheetId);
  return shown.find(({ text, sheetId }) => sameFigure(text, shownProject(sheetId!)?.showcase.big ?? "")) ?? shown[0];
}

/** The clippings as they are taped in: hers first when it scored as high as
 *  the best, because corpus order is all that put it lower. */
export function errandFirst(results: readonly Answer[]): readonly Answer[] {
  const errand = errandOf(results);
  if (!errand || errand.score !== results[0]!.score) return results;
  return [errand, ...results.filter((result) => result !== errand)];
}
