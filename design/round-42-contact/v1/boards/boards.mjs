// Round 42's boards: Contact's empty corner from 1280, drawn on the built page with drawings the site already has.
// node design/round-42-contact/v1/boards/boards.mjs <port>   (writes ../previews)
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("@playwright/test");
const out = fileURLToPath(new URL("../previews/", import.meta.url));
const port = process.argv[2] ?? "3000";

const VARIANTS = {
  now: () => {},
  // A: the hero's paddy comes back under the postcard, the ground the page ends on.
  a: () => {
    const s = document.querySelector("#contact");
    const night = document.documentElement.dataset.theme === "night";
    const box = document.createElement("div");
    const k = 1.24;
    box.style.cssText = `position:absolute;left:max(0px,calc(50% - 700px));bottom:14px;width:${750 * k}px;height:${190 * k}px;z-index:-1`;
    const layer = (name, colour, x, y, w, h, z = 0) => `<span style="position:absolute;left:${x * k}px;bottom:${y * k}px;width:${w * k}px;height:${h * k}px;z-index:${z};background:${colour};mask:url(/scenery/${name}.svg) center/100% 100% no-repeat"></span>`;
    const buf = night ? layer("buffalo-sleep", "var(--scene-buffalo)", 327, 8, 120, 72, 3) : layer("paddy-wake", "var(--scene-water)", 387, 8, 120, 72, 1) + layer("buffalo-plow", "var(--scene-buffalo)", 327, 8, 120, 72, 1);
    box.innerHTML = `<div style="position:absolute;inset:0;mask:linear-gradient(to right,transparent,#000 60px,#000 calc(100% - 60px),transparent)">${layer("paddy-water", "var(--scene-water)", 0, 0, 750, 190)}${buf}${layer("paddy", "var(--accent)", 0, 0, 750, 190, 2)}</div>`;
    s.append(box);
  },
  // B: the laptop's own arrangement: the notepad across the foot, two columns.
  b: () => {
    const g = document.querySelector("#contact [style], #contact .grid.mt-10") && [...document.querySelectorAll("#contact .grid")].find((e) => e.className.includes("grid-template-areas"));
    g.style.gridTemplateAreas = "'postcard card' 'postcard tet' 'ask ask'";
    g.style.gridTemplateRows = "auto 1fr auto";
    const ask = document.querySelector("#ask").parentElement;
    ask.style.margin = "8px 8px 0 0";
  },
};

const browser = await chromium.launch();
await Promise.all(
  Object.keys(VARIANTS).flatMap((v) =>
    [[1440, "day"], [1440, "night"], [1280, "day"]].map(async ([width, theme]) => {
      const context = await browser.newContext({ viewport: { width, height: 1500 }, reducedMotion: "reduce", colorScheme: theme === "night" ? "dark" : "light" });
      const page = await context.newPage();
      await page.goto(`http://localhost:${port}/`);
      await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
      await page.addStyleTag({ content: "header.pointer-events-none,[data-companion]{visibility:hidden!important}" });
      await page.locator("#contact").scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await page.evaluate(VARIANTS[v]);
      await page.waitForTimeout(500);
      await page.locator("#contact").screenshot({ path: `${out}${v}-${width}-${theme}.png` });
      await context.close();
    }),
  ),
);
await browser.close();
