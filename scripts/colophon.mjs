/**
 * Writes `src/content/colophon.json`: the numbers on Work's fifth sheet, the
 * one about this page (round 34). Committed, because Vercel's clone is
 * shallow and its build cannot count commits; `tests/lib/colophon.test.ts`
 * fails once the file falls too far behind HEAD.
 *
 *   pnpm colophon                          git and the unit tests, always
 *   pnpm colophon --lighthouse 95,100,100,100 --lighthouse-date 2026-12-03
 *
 * Each group keeps its own date. The browser tests come from the last
 * `pnpm test:e2e` (its JSON report, `.e2e/last.json`), JS at load and layout
 * shift from the last `pnpm perf` (`.perf/last.json`, used only when it
 * skipped no responses), Lighthouse from the flags. A group with nothing new
 * keeps what the file already says, so a run never invents a number.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const OUT = "src/content/colophon.json";
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).trim();
const today = new Date().toLocaleDateString("en-CA"); // local yyyy-mm-dd
const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};

/** Monday of a date's ISO week, as yyyy-mm-dd (UTC). */
export function weekOf(iso) {
  const d = new Date(iso.slice(0, 10) + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Commits per week from the first commit's week to the last's, empty weeks included. */
export function weekly(dates) {
  const counts = new Map();
  for (const date of dates) counts.set(weekOf(date), (counts.get(weekOf(date)) ?? 0) + 1);
  const weeks = [...counts.keys()].sort();
  const out = [];
  for (let w = weeks[0]; w <= weeks.at(-1); ) {
    out.push(counts.get(w) ?? 0);
    const d = new Date(w + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + 7);
    w = d.toISOString().slice(0, 10);
  }
  return out;
}

if (process.argv[1]?.endsWith("colophon.mjs")) {
  const head = git("rev-parse", "HEAD");
  const dates = git("log", "--format=%as", head).split("\n");
  const repo = {
    head,
    commits: dates.length,
    since: dates.at(-1),
    asOf: git("log", "-1", "--format=%as", head),
    weeks: weekly(dates),
  };

  // The unit tests, run now (a failure still writes what it found).
  const report = ".colophon-vitest.json";
  try {
    execFileSync("pnpm", ["exec", "vitest", "run", "--reporter=json", `--outputFile=${report}`], { stdio: "ignore" });
  } catch {
    // A failing test still writes the report; the count says so.
  }
  const v = JSON.parse(readFileSync(report, "utf8"));
  rmSync(report);
  const unit = { passed: v.numPassedTests, failed: v.numFailedTests, asOf: today };

  // The browser tests, from the last e2e run's JSON report.
  let e2e = old.e2e;
  if (existsSync(".e2e/last.json")) {
    const r = JSON.parse(readFileSync(".e2e/last.json", "utf8"));
    e2e = { passed: r.stats.expected, failed: r.stats.unexpected + r.stats.flaky, asOf: new Date(r.stats.startTime).toLocaleDateString("en-CA") };
  }

  let perf = old.perf;
  if (existsSync(".perf/last.json")) {
    const p = JSON.parse(readFileSync(".perf/last.json", "utf8"));
    // Only a run of the home page, the page this sheet is on, with nothing skipped.
    if (p.skipped === 0 && new URL(p.url).pathname === "/") perf = { jsAtLoadKb: Number((p.loadScriptBytes / 1024).toFixed(1)), cls: p.cls, asOf: p.asOf };
    else console.warn(".perf/last.json is not a clean run of /; kept the old perf numbers");
  }

  let lighthouse = old.lighthouse;
  if (flag("--lighthouse")) {
    const [performance, accessibility, bestPractices, seo] = flag("--lighthouse").split(",").map(Number);
    lighthouse = { performance, accessibility, bestPractices, seo, asOf: flag("--lighthouse-date") ?? today };
  }

  // The widths every UI change is shot at (design-shots.mjs, VIEWPORTS).
  const shots = readFileSync("scripts/design-shots.mjs", "utf8");
  const block = shots.slice(shots.indexOf("const VIEWPORTS"), shots.indexOf("];", shots.indexOf("const VIEWPORTS")));
  const widths = [...block.matchAll(/width: (\d+)/g)].map((m) => Number(m[1]));

  for (const [name, group] of Object.entries({ e2e, perf, lighthouse })) {
    if (!group) throw new Error(`No ${name} numbers yet: run it once (see the header).`);
  }
  writeFileSync(OUT, JSON.stringify({ repo, widths, unit, e2e, perf, lighthouse }, null, 2) + "\n");
  console.log(`${OUT}: ${repo.commits} commits in ${repo.weeks.length} weeks; ${unit.passed + e2e.passed} tests pass, ${unit.failed + e2e.failed} fail`);
}
