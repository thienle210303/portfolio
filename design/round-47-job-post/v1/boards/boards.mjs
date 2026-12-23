// node design/round-47-job-post/v1/boards/boards.mjs <port>: draws each state on the built notepad, writes ../previews
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { STATES } from "./states.mjs";
const { chromium } = createRequire(import.meta.url)("@playwright/test");
const out = fileURLToPath(new URL("../previews/", import.meta.url));
const browser = await chromium.launch();
const shots = Object.keys(STATES).flatMap((s) => [[s, 1440, "day"], [s, 390, "day"]]).concat([["3-marked", 1440, "night"], ["3-marked", 390, "night"], ["3-marked", 320, "day"], ["3-marked", 1024, "day"]]);
const shoot = async ([name, width, theme]) => {
  const s = STATES[name];
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${process.argv[2] ?? 3300}/`);
  await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
  await page.addStyleTag({ content: `header.pointer-events-none,[data-companion]{visibility:hidden!important}${s.css}` });
  await page.locator("#ask").scrollIntoViewIfNeeded();
  await page.locator("[data-ask-chat]").waitFor();
  if (s.open) {
    await page.locator("#ask input").fill(s.found ? "What do you do at DoorDash?" : "kubernetes");
    await page.locator("#ask button[type=submit]").click();
    await page.waitForTimeout(900);
  }
  await page.evaluate((s) => {
    const ask = document.querySelector("[data-ask-chat]"), form = ask.querySelector("form"), list = form.nextElementSibling;
    if (s.bring) list.insertAdjacentHTML("afterend", `<button class="jp-bring" type="button"><i></i>Got a job post? Bring it here.</button>`);
    if (s.paste) {
      list?.remove();
      form.outerHTML = `<div style="display:grid;gap:6px"><span class="font-mono text-[12px] text-fg-muted">The job post</span><textarea class="jp-area" placeholder="Paste it here"></textarea>
        <p class="font-mono text-[12px] text-fg-muted">It stays in your browser. Nothing is sent or saved.</p>
        <div class="jp-row"><button class="jp-quiet" type="button">Ask a question</button><button class="ask-stamp inline-flex h-11 items-center rounded-[3px] border-2 border-fg px-4 font-mono text-[15px] font-bold text-fg" type="button">Read it</button></div></div>`;
    }
    if (s.log) {
      const log = ask.querySelector("[role=log]");
      log.querySelector("ol").outerHTML = `<div class="pt-2 pb-4">${s.log}</div>`;
      // Where the pad is two columns (1024 to 1279) my note goes beside the post, not under it.
      if (s.foot) (innerWidth >= 1024 && innerWidth < 1280 ? form : log).insertAdjacentHTML(innerWidth >= 1024 && innerWidth < 1280 ? "beforebegin" : "afterend", s.foot);
      // The window opens on the chosen ring, as "Next ring" would leave it.
      const on = log.querySelector("[aria-pressed]");
      log.scrollTop = on ? on.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - log.clientHeight / 2 : 0;
      list?.remove();
      form.insertAdjacentHTML("afterend", `<button class="jp-bring" type="button"><i></i>Bring another job post</button>`);
    }
  }, { ...s });
  await page.waitForTimeout(500);
  const small = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, ask: document.querySelector("#ask").offsetHeight,
    spill: [...document.querySelectorAll(".jp-ring")].filter((r) => r.getBoundingClientRect().right > document.querySelector(".jp-post").getBoundingClientRect().right).map((r) => r.textContent) }));
  console.log(name, width, theme, JSON.stringify(small));
  await page.locator(width >= 1024 ? "#contact" : "#ask").screenshot({ path: `${out}${name}-${width}-${theme}.png` });
  if (width === 1440) await page.locator("#ask").screenshot({ path: `${out}${name}-close-${theme}.png` });
  await ctx.close();
};
// Four pages at a time.
const queue = [...shots];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await shoot(queue.shift()); }));
await browser.close();
