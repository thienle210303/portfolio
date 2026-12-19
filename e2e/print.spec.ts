import { test, expect } from "@playwright/test";
import { careerEntries } from "../src/content/portfolio";

/**
 * The print stylesheet (globals.css `@media print`) has never been
 * exercised by a test before this file. Every test here emulates print
 * media rather than reading CSS text, so these assert the stylesheet's
 * actual rendered *effect*, not its source.
 */
test.beforeEach(async ({ page }) => {
  // Playwright retries clicks until an element is actionable, but it dispatches
  // key presses immediately and reads the DOM immediately. Both race React's
  // hydration on a page this long, which is how a suite that passed became
  // intermittently red once sections were reordered. Waiting for the network to
  // settle is the closest available "the islands are live now" signal.
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.emulateMedia({ media: "print" });
});

test("the site header is not visible in print", async ({ page }) => {
  // Scoped to the sticky nav header's own class (not a bare `header`
  // selector): the résumé section also renders a `.print-only` identity
  // `<header>` for print, so an unscoped locator would match both.
  await expect(page.locator("header.no-print")).toBeHidden();
});

test("no contact form is visible in print", async ({ page }) => {
  // Asserts over every match rather than assuming a single form, so a second
  // one added to Contact is covered without editing this test.
  const forms = page.locator("#contact form");
  expect(await forms.count()).toBeGreaterThan(0);
  for (const form of await forms.all()) {
    await expect(form).toBeHidden();
  }
});

test("the footer is not visible in print", async ({ page }) => {
  await expect(page.locator("body > footer")).toBeHidden();
});

/*
 * The résumé is a route now, not a section, so printing splits in two: the
 * home page prints itself, and /resume is the document you actually take away.
 * The old stylesheet hid every section except #resume — with that section gone
 * it would have matched everything and printed a blank sheet, which is what
 * the first test below exists to catch.
 */
test("the home page prints its content rather than a blank sheet", async ({ page }) => {
  const sections = page.locator("main > section");
  expect(await sections.count()).toBeGreaterThan(0);

  let visible = 0;
  for (const section of await sections.all()) {
    if (await section.isVisible()) visible += 1;
  }
  expect(visible, "print CSS hid every section on the page").toBeGreaterThan(0);
});

/*
 * Regression: `.rail` is `no-print`, but `display: none` on a grid item does
 * not remove the 10rem track `.rail-layout` reserves for it at >=1024px — and
 * the content column, placed by `lg:order-2` alone with no explicit
 * `grid-column`, auto-flowed into that empty rail track. A whole section
 * squeezed into 160px: Selected Work's inner grid (deleted in round 18:
 * minmax(0,1fr) + a 10rem index column + a 2rem gap) then resolved its content track to 0px, prose
 * wrapped one character per line, and the page grew to ~340,000px — tall
 * enough that Chromium's print capture failed outright. The print stylesheet
 * now collapses `.rail-layout` to a plain block, which is what this asserts.
 */
test("hiding the margin rail must not strand section content in its grid track", async ({ page }) => {
  // Round 21 took the Journey's rail away with the board, and no section has
  // one now; the loop guards any that comes back, the article check below
  // still bites today.
  const layouts = page.locator("main .rail-layout");

  for (const layout of await layouts.all()) {
    const widths = await layout.evaluate((el) => ({
      layout: el.getBoundingClientRect().width,
      content: el.firstElementChild?.getBoundingClientRect().width ?? 0,
    }));
    // The content column is the layout's first child (Section.tsx renders it
    // ahead of the rail in DOM order). With the rail hidden it should span
    // the layout; stranded in the 10rem rail track it measures ~12% of it.
    expect(widths.content).toBeGreaterThan(widths.layout / 2);
  }

  // And the concrete symptom: the Diary's pages keep a real measure.
  const article = page.locator("#record article").first();
  const articleWidth = await article.evaluate((el) => el.getBoundingClientRect().width);
  expect(articleWidth, "a Diary page collapsed to zero width in print").toBeGreaterThan(200);
});

/*
 * Companion regression: `[data-print-expand] *` restores `overflow: visible`
 * so collapsed disclosures print in full — but that also un-clipped every
 * `.sr-only` node inside them. Screen-reader text is a 1px box whose nowrap
 * content is held in only by `overflow: hidden` (clip-path hides it visually
 * either way), so the document's scrollable area silently grew ~1300px past
 * the paper edge. The stylesheet re-clips `.sr-only` at higher specificity;
 * this asserts the page stays within its own viewport width in print.
 */
test("the Journey prints its tags, not its oak", async ({ page }) => {
  // Round 35: a tag's own ink drawing is on its paper, and prints with it.
  const scenery = page.locator("#tree [data-scenery]:not([data-manila] [data-scenery])");
  expect(await scenery.count()).toBeGreaterThan(0);
  for (const el of await scenery.all()) {
    expect(await el.evaluate((node) => getComputedStyle(node.closest(".no-print") ?? node).display)).toBe("none");
  }
  const tags = page.locator("[data-hanging-tags] [data-manila]");
  await expect(tags).toHaveCount(6);
  for (const tag of await tags.all()) await expect(tag).toBeVisible();
});

test("print media does not create phantom horizontal overflow", async ({ page }) => {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth, "document scrolls sideways under print media").toBeLessThanOrEqual(
    clientWidth + 1,
  );
});

// The subtlest part of the print stylesheet: `data-print-expand` must force a
// *collapsed* disclosure's panel open for print, including restoring
// visibility on Disclosure's inner wrapper (the element that pulls collapsed
// content out of the tab order on-screen — see Disclosure.tsx). The Record's
// rows were the page's disclosures until round 23 turned it into a book; the
// ones left are the chat's, under an answer, so an answer is asked for first.
test("a collapsed disclosure's content is forced open for print", async ({ page }) => {
  await page.emulateMedia({ media: "screen" });
  await page.locator("#ask").scrollIntoViewIfNeeded();
  const chip = page.getByRole("button", { name: "What do you do at DoorDash?" });
  await expect(chip).toBeVisible({ timeout: 15_000 });
  await chip.click();
  await expect(page.getByRole("list", { name: "Sourced answers" })).toBeVisible();
  const trigger = page.locator("#ask button[aria-expanded='false'][aria-controls]").first();
  await expect(trigger).toBeAttached();
  const panelId = await trigger.getAttribute("aria-controls");

  await page.emulateMedia({ media: "print" });
  const panel = page.locator(`#${panelId}`);
  await expect(panel).toHaveAttribute("data-print-expand", "");

  const panelDisplay = await panel.evaluate((el) => getComputedStyle(el).display);
  expect(panelDisplay, "[data-print-expand] must force display: block in print").toBe("block");

  // Polled, not read once. Disclosure's inner wrapper carries
  // `transition-[visibility] delay-200` so that closing keeps content out of
  // the tab order until the collapse finishes (see Disclosure.tsx). Switching
  // to print media flips the computed value through that same transition, so
  // an immediate read still sees `hidden` — the stylesheet is right, the
  // assertion was just faster than the delay.
  const innerWrapper = panel.locator("> div").first();
  await expect
    .poll(
      () => innerWrapper.evaluate((el) => getComputedStyle(el).visibility),
      { message: "the inner wrapper that hides collapsed content on-screen must be visible in print" },
    )
    .toBe("visible");
});

// Practical, not textual: reads the resolved ::after content off a real
// external link rather than the stylesheet source, so it reflects what a
// printed page would actually show.
test("external link hrefs are appended after the link text for print", async ({ page }) => {
  const link = page.locator('main a[href^="http"]').first();
  await expect(link).toBeAttached();

  const href = await link.getAttribute("href");
  expect(href).toBeTruthy();

  const afterContent = await link.evaluate((el) => window.getComputedStyle(el, "::after").content);
  expect(afterContent, `::after content for ${href} was "${afterContent}"`).toContain(href ?? "");
});

test.describe("the résumé route", () => {
  test("prints its content and drops its screen-only chrome", async ({ page }) => {
    await page.goto("/resume");
    await page.waitForLoadState("networkidle");
    await page.emulateMedia({ media: "print" });

    // Round 23: the route is the PDF in a viewer, so the PDF frame is what
    // prints. Round 25: under 40rem there is no frame, and page one's picture
    // prints instead (its Open and Download are for the screen only).
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if ((page.viewportSize()?.width ?? 0) >= 640) {
      await expect(page.locator("main iframe")).toHaveAttribute("src", "/thien-le-resume.pdf");
    } else {
      await expect(page.locator("main iframe")).toHaveCount(0);
      await expect(page.locator("main [data-resume-preview] img")).toBeVisible();
      await expect(page.getByRole("link", { name: "Open the PDF", exact: true })).toBeHidden();
    }

    // The back link and the download button are for the screen only.
    await expect(page.getByRole("link", { name: /Back to the site/ })).toBeHidden();
    await expect(page.getByRole("link", { name: /Download PDF/ })).toBeHidden();
  });
});

// The Diary is a book on screen and its pages one under another on paper
// (round 23): no tabs, corners, folios or counter, every page whatever tab was
// on, and no scroller.
test("the Diary prints its pages one under another, every one of them", async ({ page }) => {
  await page.emulateMedia({ media: "print" });
  // (Not the contents' second page: on paper the contents is one page, round 38.)
  const slots = page.locator('#record .diary-slot:not(.diary-slot-blank):not([data-page="contents-more"])');
  const count = await slots.count();
  expect(count).toBeGreaterThan(10);
  const tops: number[] = [];
  for (const slot of await slots.all()) {
    await expect(slot).toBeVisible();
    const box = (await slot.boundingBox())!;
    tops.push(Math.round(box.y));
    expect(box.width, "a page is as wide as the sheet").toBeGreaterThan(200);
  }
  expect(tops, "pages stack, in order").toEqual([...tops].toSorted((a, b) => a - b));
  expect(new Set(tops).size, "no two pages share a place").toBe(count);
  for (const hidden of ["#record .diary-tabs", "#record .diary-corner", "#record [data-diary-page]", "#record .diary-folio"]) {
    for (const el of await page.locator(hidden).all()) await expect(el).toBeHidden();
  }
  const track = await page.locator("#record .diary-track").evaluate((el) => ({ overflow: getComputedStyle(el).overflowX, display: getComputedStyle(el).display }));
  expect(track).toEqual({ overflow: "visible", display: "block" });
});

// Every entry's headline-sized title prints with its page.
test("every entry prints, with its title", async ({ page }) => {
  for (const entry of careerEntries) {
    const heading = page.locator(`#record #journey-entry-${entry.id}`).getByRole("heading").first();
    await expect(heading).toBeVisible();
  }
});
