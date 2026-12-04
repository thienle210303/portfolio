/**
 * Measures what a phone actually downloads and how long it waits, against a
 * running production build. Deliberately NOT part of `pnpm verify`: it needs
 * a server, and `verify` must stay hermetic.
 *
 * Usage:
 *   pnpm build
 *   PORT=3100 pnpm start &
 *   pnpm perf
 *
 * Throttling matches the Lighthouse mobile preset's shape: 4x CPU slowdown
 * and roughly 1.6 Mbps down with 150 ms latency. Numbers are comparable
 * between runs on the same machine; they are not Lighthouse scores.
 *
 * Two JS figures, which answer different questions:
 *   - JS: every script response from navigation start through the 8 s wait
 *     after `load`, including chunks fetched on idle. This catches anything fetched on idle.
 *   - JS at load: only script responses that began before the window `load`
 *     event, i.e. what blocks the page becoming interactive. Same counting
 *     and skipped-response rules as JS.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("@playwright/test");

const targetUrl = process.env.PERF_URL || "http://localhost:3100/";

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 412, height: 823 },
  deviceScaleFactor: 2.625,
  isMobile: true,
  hasTouch: true,
});

// Observers must exist before the document runs, or LCP and long tasks that
// happen during load are simply never seen.
await context.addInitScript(() => {
  window.__perf = { lcp: 0, lcpEl: "", longTasks: [], cls: 0 };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__perf.lcp = entry.startTime;
      window.__perf.lcpEl = entry.element
        ? entry.element.tagName + "#" + (entry.element.id || "") + "." + String(entry.element.className || "").slice(0, 30)
        : "?";
    }
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__perf.longTasks.push(Math.round(entry.duration));
  }).observe({ type: "longtask", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__perf.cls += entry.value;
  }).observe({ type: "layout-shift", buffered: true });
});

const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await cdp.send("Network.enable");
// NOTE: the parameter is `latency`, not `latencyMs`. The other spelling is
// rejected as "Invalid parameters" with no further explanation.
await cdp.send("Network.emulateNetworkConditions", {
  offline: false,
  latency: 150,
  downloadThroughput: Math.round((1.6 * 1024 * 1024) / 8),
  uploadThroughput: Math.round((750 * 1024) / 8),
});
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

const bytes = { script: 0, stylesheet: 0, font: 0, other: 0 };

/*
 * The same responses, read a second and independent way.
 *
 * `sizes()` asks the browser what it actually received, and throws for a
 * response that never finished. `content-length` is what the server said it
 * was sending, and is in the headers either way. Both are encoded (on-the-wire)
 * bytes, so they should agree — and when they do not, the gap *is* the error
 * bar on this measurement. Printing one number and not the other is how a run
 * that quietly lost three chunks reads as a clean 35 KB improvement.
 */
const headerBytes = { script: 0, stylesheet: 0, font: 0, other: 0 };
let skipped = 0;
let loaded = false;
let loadScriptBytes = 0;
page.on("load", () => {
  loaded = true;
});
let noContentLength = 0;

page.on("response", async (response) => {
  const type = response.request().resourceType();
  const bucket = type in bytes ? type : "other";

  const beforeLoad = !loaded;
  const declared = Number(response.headers()["content-length"]);
  if (Number.isFinite(declared)) headerBytes[bucket] += declared;
  else noContentLength += 1;

  try {
    const sizes = await response.request().sizes();
    bytes[bucket] += sizes.responseBodySize || 0;
    if (beforeLoad && bucket === "script") loadScriptBytes += sizes.responseBodySize || 0;
  } catch {
    // A response that never finished has no sizes. Skipping it under-reports
    // rather than crashing the run, which is the right trade for a metric —
    // but only if the run says how much it skipped. Counted, and printed
    // below, so an under-report cannot be mistaken for a smaller bundle.
    skipped += 1;
  }
});

await page.goto(targetUrl, { waitUntil: "load" });
await page.waitForTimeout(8000);

const metrics = await page.evaluate(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  const fcp = performance.getEntriesByName("first-contentful-paint")[0];
  return {
    fcp: Math.round(fcp ? fcp.startTime : 0),
    load: Math.round(nav.loadEventEnd),
    lcp: Math.round(window.__perf.lcp),
    lcpEl: window.__perf.lcpEl,
    tbt: window.__perf.longTasks.reduce((sum, d) => sum + Math.max(0, d - 50), 0),
    cls: Number(window.__perf.cls.toFixed(4)),
    domNodes: document.querySelectorAll("body *").length,
  };
});

const kb = (n) => (n / 1024).toFixed(1);
const row = [
  kb(bytes.script) + " KB",
  kb(loadScriptBytes) + " KB",
  kb(bytes.stylesheet) + " KB",
  kb(bytes.font) + " KB",
  metrics.lcp + " ms",
  metrics.tbt + " ms",
  String(metrics.cls),
  String(metrics.domNodes),
].join(" | ");

console.log("| JS | JS at load | CSS | Fonts | LCP | TBT | CLS | DOM nodes |");
console.log("|---|---|---|---|---|---|---|---|");
console.log("| " + row + " |");
console.log("");
console.log(
  skipped === 0
    ? "Responses with no sizes(): 0 — nothing was dropped from the totals above."
    : `Responses with no sizes(): ${skipped} — THE TOTALS ABOVE ARE UNDER-REPORTED. ` +
        "Re-run before recording the number anywhere.",
);
console.log(
  `content-length cross-check: JS ${kb(headerBytes.script)} KB, CSS ${kb(headerBytes.stylesheet)} KB, ` +
    `fonts ${kb(headerBytes.font)} KB (${noContentLength} response(s) declared none, so this is a floor).`,
);
console.log("LCP element: " + metrics.lcpEl);
console.log(JSON.stringify({ bytes, loadScriptBytes, headerBytes, skipped, noContentLength, ...metrics }, null, 2));
// The last run, for `pnpm colophon` (round 34): it takes JS at load and CLS
// from here only when nothing was skipped.
mkdirSync(".perf", { recursive: true });
writeFileSync(
  ".perf/last.json",
  JSON.stringify({ url: targetUrl, asOf: new Date().toLocaleDateString("en-CA"), loadScriptBytes, skipped, cls: metrics.cls }, null, 2) + "\n",
);

await browser.close();
