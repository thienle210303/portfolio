import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { oncePerEngine } from "./once";

/** A job post brought to the notepad (round 47, `src/sections/Contact/JobPost.tsx`). */

const POST = `Software Engineer, Data Platform

What you'll need
- A degree in computer science, or the same by experience
- 3+ years of backend work
- Strong Python and SQL
- Web scraping at scale, Playwright or similar
- Comfort with AI development assistants and third-party integrations
- Docker and Kubernetes

Nice to have
- Go or Rust
- Hands-on work with AI agents
- https://example.com/a-very-long-link-that-has-nowhere-at-all-to-break-on-a-small-phone
${Array.from({ length: 50 }, (_, i) => `- Line ${i + 1} of a post as long as a real one, about how the team works`).join("\n")}`;

const paper = (page: Page) => page.getByRole("group", { name: "Your job post" });
const note = (page: Page) => page.getByRole("group", { name: "My note on this ring" });

async function bring(page: Page, post = POST) {
  await page.goto("/#ask");
  await page.getByRole("button", { name: "Got a job post? Bring it here." }).click();
  const box = page.getByRole("textbox", { name: "The job post" });
  await expect(box).toBeFocused();
  await box.fill(post);
  await page.getByRole("button", { name: "Read it" }).click();
}

test.beforeEach(() => {
  test.skip(!oncePerEngine(test.info()), "sets its own viewports; once per engine");
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
]) {
  test(`circles what I've worked with, and Next walks the rings inside the window (${size.width})`, async ({ page }) => {
    await page.setViewportSize(size);
    await bring(page);
    await expect(page.getByText("circled 11 things")).toBeVisible();
    await expect(paper(page).locator("[data-ring]")).toHaveCount(11);
    // One note shows, whichever side the sheet's own width puts it on.
    await expect(note(page)).toHaveCount(1);
    await expect(note(page)).toContainText("1 of 11: computer science");

    const next = page.getByRole("button", { name: "Next ring" });
    await next.scrollIntoViewIfNeeded();
    // Measured once the notepad has unfolded: until then the page is still growing.
    await page.locator("#ask").evaluate((ask) => Promise.all(ask.getAnimations({ subtree: true }).map((each) => each.finished.catch(() => {}))));
    const held = await page.evaluate(() => window.scrollY);
    for (let i = 2; i <= 11; i++) {
      await next.click();
      await expect(note(page)).toContainText(`${i} of 11:`);
      // The chosen ring comes into the window; the page stays where it is.
      const ring = paper(page).locator('[aria-pressed="true"]');
      await expect
        .poll(() =>
          ring.evaluate((el) => {
            const box = el.getBoundingClientRect();
            const pad = el.closest('[role="log"]')!.getBoundingClientRect();
            return box.top >= pad.top - 1 && box.bottom <= pad.bottom + 1;
          }),
        )
        .toBe(true);
    }
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - held)).toBeLessThan(2);

    const fit = await page.evaluate(() => {
      const post = document.querySelector(".ask-post")!.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        window: (() => {
          const log = document.querySelector('#ask [role="log"]')!;
          return log.scrollWidth - log.clientWidth;
        })(),
        spilled: [...document.querySelectorAll(".ask-ring-pen")].filter((pen) => pen.getBoundingClientRect().right > post.right + 1).length,
      };
    });
    expect(fit).toEqual({ overflow: 0, window: 0, spilled: 0 });
  });
}

test("Moon walks from a ring to the work it is about, and back", async ({ page }) => {
  await bring(page);
  await paper(page).getByRole("button", { name: "Web scraping" }).click();
  await note(page).getByRole("link", { name: "Moon, take me there" }).click();
  await expect(page.getByRole("button", { name: "Back to my question" })).toBeFocused();
  await expect(page.locator("#work-dd-scraper-platform [data-sheet-figure]")).toHaveAttribute("data-ringed", "");
  await page.getByRole("button", { name: "Back to my question" }).click();
  await expect(note(page).getByRole("link", { name: "Moon, take me there" })).toBeFocused();
});

test("nothing it knows: says so, no note, and a question still works", async ({ page }) => {
  await bring(page, "Licensed Electrician\n- A state journeyman license\n- Work at heights");
  await expect(page.getByText("circled nothing")).toBeVisible();
  await expect(note(page)).toHaveCount(0);
  await expect(page.locator(".pad-scrap")).toHaveCount(0);
  const field = page.getByRole("textbox", { name: "Your question" });
  await field.fill("What do you do at DoorDash?");
  await field.press("Enter");
  await expect(page.getByRole("list", { name: "Sourced answers" })).toBeVisible();
});

test("works from the keyboard and sends nothing", async ({ page }) => {
  await page.goto("/#ask");
  await page.getByRole("button", { name: "Got a job post? Bring it here." }).waitFor();
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.postData()?.includes("Kubernetes")) sent.push(request.url());
  });
  await page.getByRole("button", { name: "Got a job post? Bring it here." }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.insertText(POST);
  await page.getByRole("button", { name: "Read it" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Your question" })).toBeFocused();
  await paper(page).getByRole("button", { name: "Rust" }).focus();
  await page.keyboard.press("Space");
  await expect(note(page)).toContainText("Rust");
  await expect(note(page).getByRole("link")).toHaveAttribute("href", /^https:/);
  expect(sent).toEqual([]);
});

test("rings are drawn on where motion is welcome, and simply there under reduced motion", async ({ page }) => {
  const animation = () => page.locator(".ask-ring-pen").first().evaluate((el) => getComputedStyle(el).animationName);
  await bring(page);
  expect(await animation()).toBe("pen-ring");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await animation()).toBe("none");
});

for (const theme of ["day", "night"]) {
  test(`the box and the circled post pass axe (${theme})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
    await page.goto("/#ask");
    await page.evaluate((value) => document.documentElement.setAttribute("data-theme", value), theme);
    const audit = () =>
      new AxeBuilder({ page }).include("#ask").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    await page.getByRole("button", { name: "Got a job post? Bring it here." }).click();
    expect((await audit()).violations).toEqual([]);
    await page.getByRole("textbox", { name: "The job post" }).fill(POST);
    await page.getByRole("button", { name: "Read it" }).click();
    await expect(note(page)).toBeVisible();
    expect((await audit()).violations).toEqual([]);
  });
}
