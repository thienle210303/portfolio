import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { oncePerEngine } from "./once";

/** Moon's errand (round 39, `src/sections/Contact/Errand.tsx`). */

const SIZES = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
];

const slip = (page: Page) => page.getByRole("group", { name: "Moon’s errand" });
const tab = (page: Page) => page.getByRole("link", { name: "Moon, take me there" });
const sheet = (page: Page) => page.locator("#work-dd-scraper-platform");

async function ask(page: Page, question: string) {
  await page.goto("/#ask");
  const field = page.getByRole("textbox", { name: "Your question" });
  await field.fill(question);
  await field.press("Enter");
}

test.beforeEach(() => {
  test.skip(!oncePerEngine(test.info()), "sets its own viewports; once per engine");
});

for (const size of SIZES) {
  test(`she walks to the sheet, sits on it, rings the number and comes back (${size.width})`, async ({ page }) => {
    await page.setViewportSize(size);
    await ask(page, "Show me the production scrapers");
    await expect(page.getByText(/^read \d+ notes, kept 3$/)).toBeVisible();
    await expect(page.locator("[data-pad-pair] [data-cat]")).toHaveCount(2);
    await tab(page).scrollIntoViewIfNeeded();
    // Measured at the press itself: Playwright may scroll to make it.
    await tab(page).evaluate((link) =>
      link.addEventListener("click", () => (link.dataset.top = String(link.getBoundingClientRect().top)), { capture: true, once: true }),
    );

    await tab(page).click();
    await expect(page.getByRole("button", { name: "Stop here" })).toBeFocused();
    await expect(page.locator('[data-errand-moon="walking"]')).toBeVisible();
    // The roaming pair is away, so she is the only Moon.
    await expect(page.locator('[data-companion] [data-cat]:visible')).toHaveCount(0);

    await expect(page.getByRole("button", { name: "Back to my question" })).toBeFocused();
    await expect(slip(page).getByRole("status")).toHaveText("Here’s where I wrote that.");
    const figure = sheet(page).locator("[data-sheet-figure]");
    await expect(figure).toHaveAttribute("data-ringed", "");
    // The number is on screen, clear of the slip, and she is on the sheet's edge.
    const boxes = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().toJSON() as DOMRect;
      return {
        figure: box("#work-dd-scraper-platform [data-sheet-figure]"),
        slip: box(".errand-slip"),
        moon: box('[data-errand-moon="there"]'),
        sheet: box("#work-dd-scraper-platform"),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        height: window.innerHeight,
      };
    });
    expect(boxes.figure.top).toBeGreaterThan(0);
    expect(boxes.figure.bottom).toBeLessThan(boxes.slip.top);
    expect(boxes.slip.bottom).toBeCloseTo(boxes.height, 0);
    expect(Math.abs(boxes.moon.bottom - boxes.sheet.top)).toBeLessThan(8);
    expect(boxes.overflow).toBeLessThanOrEqual(0);

    await page.getByRole("button", { name: "Back to my question" }).click();
    await expect(slip(page)).toHaveCount(0);
    await expect(tab(page)).toBeFocused();
    await expect
      .poll(() => tab(page).evaluate((link) => Math.abs(link.getBoundingClientRect().top - Number(link.dataset.top))))
      .toBeLessThan(3);
    await expect(figure).not.toHaveAttribute("data-ringed");
  });
}

test("Stop, Escape and the visitor's own scroll each end the walk where it is", async ({ page }) => {
  await ask(page, "Show me the production scrapers");
  const ways = [
    () => page.getByRole("button", { name: "Stop here" }).click(),
    () => page.keyboard.press("Escape"),
    () => page.mouse.wheel(0, 10),
  ];
  for (const stop of ways) {
    await tab(page).click();
    await expect(slip(page)).toBeVisible();
    await stop();
    await expect(slip(page)).toHaveCount(0);
    const held = await page.evaluate(() => window.scrollY);
    await page.waitForTimeout(400);
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - held)).toBeLessThan(40);
    await expect(page.locator("html")).not.toHaveAttribute("data-errand");
  }
});

test("Done leaves you reading the sheet", async ({ page }) => {
  await ask(page, "Show me the production scrapers");
  await tab(page).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(slip(page)).toHaveCount(0);
  await expect(sheet(page).getByRole("link")).toBeFocused();
  await expect(page.locator("[data-errand-moon]")).toHaveCount(0);
});

test("nothing found: no paper and no errand", async ({ page }) => {
  await ask(page, "how do I file my taxes");
  await expect(page.locator("[data-pad-pair] [data-cat]")).toHaveCount(2);
  await expect(page.locator(".pad-scrap")).toHaveCount(0);
  await expect(tab(page)).toHaveCount(0);
});

test("with reduced motion the page is simply there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ask(page, "Show me the production scrapers");
  await tab(page).click();
  await expect(page.getByRole("button", { name: "Back to my question" })).toBeFocused({ timeout: 1000 });
  await expect(sheet(page).locator("[data-ringed]")).toBeInViewport();
});

test("cats sent to bed run no errands; the section link stays", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("companion", "resting"));
  await ask(page, "Show me the production scrapers");
  await expect(page.getByRole("link", { name: "More on this in Work" }).first()).toBeAttached();
  await expect(tab(page)).toHaveCount(0);
  await expect(page.locator("[data-pad-pair]")).toHaveCount(0);
});

for (const theme of ["day", "night"]) {
  test(`the slip, the cats and the ringed sheet pass axe (${theme})`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
    await ask(page, "Show me the production scrapers");
    await tab(page).click();
    await expect(page.getByRole("button", { name: "Back to my question" })).toBeFocused();
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const { violations } = await new AxeBuilder({ page })
      .include(".errand-slip")
      .include("#work-dd-scraper-platform")
      .include("#ask")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations).toEqual([]);
  });
}
