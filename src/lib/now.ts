import { now } from "@/content/portfolio";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** "2026-11" → "Nov 2026": when the new growth was last true. */
export function nowAsOfLabel(asOf: string = now.asOf): string {
  const match = /^(\d{4})-(\d{2})$/.exec(asOf);
  const month = match ? MONTHS[Number(match[2]) - 1] : undefined;
  if (!match || !month) throw new Error(`now.asOf must be YYYY-MM, got "${asOf}"`);
  return `${month} ${match[1]}`;
}

/** The receipt's fragment, "2025 – now" on the hero's line (round 30). */
export const NOW_ID = "now";

/** Work's tickets, on the pass now (round 36): where the receipt's back points. */
export const NOW_PASS_ID = "work-now";

/** Round 37 (Thien: "distinguished between each current work"): a receipt
 *  line's status as a till prints it, short enough to share the line with the
 *  name at 150px of paper. The full word is read aloud. */
const TILL_CODES: Readonly<Record<string, string>> = {
  scraping: "SCRAPE",
  building: "BUILD",
  testing: "TEST",
  prototyping: "PROTO",
};

export function tillCode(status: string): string {
  const code = TILL_CODES[status];
  if (!code) throw new Error(`now: no till code for status "${status}"`);
  return code;
}
