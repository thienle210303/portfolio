import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import colophon from "@/content/colophon.json";
import { weekly } from "../../scripts/colophon.mjs";

const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8" }).trim();

/** How far HEAD may run past the counted commit before `pnpm colophon` is due. */
const SLACK = 40;

describe("colophon (Work's sheet about this page)", () => {
  it("counts a week per ISO week, empty weeks included", () => {
    // 2026-08-16 is a Sunday (its week starts 08-10); 08-24 has none.
    expect(weekly(["2026-08-31", "2026-08-17", "2026-08-16"])).toEqual([1, 1, 0, 1]);
  });

  it("is the repo's own count at the commit it names", () => {
    const { head, commits, weeks } = colophon.repo;
    expect(weeks.reduce((a, b) => a + b, 0)).toBe(commits);
    expect(Number(git("rev-list", "--count", head))).toBe(commits);
  });

  it(`is no more than ${SLACK} commits behind HEAD (run pnpm colophon)`, () => {
    const behind = Number(git("rev-list", "--count", `${colophon.repo.head}..HEAD`));
    expect(behind).toBeLessThanOrEqual(SLACK);
  });
});
