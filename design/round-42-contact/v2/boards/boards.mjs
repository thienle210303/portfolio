// node design/round-42-contact/v2/boards/boards.mjs <port>: puts each scene in the built page and writes ../previews
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { sea, market, street } from "./scenes.mjs";
const { chromium } = createRequire(import.meta.url)("@playwright/test");
const out = fileURLToPath(new URL("../previews/", import.meta.url));
const browser = await chromium.launch();
await Promise.all(Object.entries({ "a-sea": sea, "b-market": market, "c-street": street }).flatMap(([name, draw]) =>
  [[1440, "day"], [1440, "night"], [1280, "day"]].map(async ([width, theme]) => {
    const page = await (await browser.newContext({ viewport: { width, height: 1500 }, deviceScaleFactor: width === 1440 ? 1.5 : 1, reducedMotion: "reduce" })).newPage();
    await page.goto(`http://localhost:${process.argv[2] ?? 3000}/`);
    await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
    await page.addStyleTag({ content: "header.pointer-events-none,[data-companion],#contact [data-scenery=contact-paddy]{visibility:hidden!important}" });
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await page.evaluate((svg) => {
      const box = document.createElement("div");
      box.style.cssText = "position:absolute;left:max(0px,calc(50% - 700px));bottom:0;width:930px;z-index:-1;mask:linear-gradient(to right,transparent,#000 60px,#000 calc(100% - 60px),transparent)";
      box.innerHTML = svg;
      document.querySelector("#contact").append(box);
    }, draw(theme === "night"));
    await page.locator("#contact").screenshot({ path: `${out}${name}-${width}-${theme}.png` });
    if (width === 1440) {
      const b = await page.locator("#contact").boundingBox();
      await page.screenshot({ path: `${out}${name}-close-${theme}.png`, fullPage: true, clip: { x: 0, y: b.y + (await page.evaluate(() => scrollY)) + b.height - 330, width: 870, height: 330 } });
    }
  })));
await browser.close();
