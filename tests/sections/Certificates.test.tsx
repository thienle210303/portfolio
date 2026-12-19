import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Certificates, { CERTIFICATES_ID, awardImage, buildWall } from "@/sections/Certificates/Certificates";
import Record from "@/sections/Record/Record";
import { achievements, careerEntries, certifications, record } from "@/content/portfolio";

// Round 37 v3: the certificates and awards, prints on the sky after Work.
describe("the certificates wall", () => {
  const scans = certifications.filter((c) => "stamp" in c).length + achievements.filter((a) => awardImage(a)).length;
  const total = certifications.length + achievements.length;

  it("hangs every scan as a print that opens it, and every other one as a rosette", () => {
    render(<Certificates />);
    expect(document.getElementById(CERTIFICATES_ID)).toHaveAttribute("aria-labelledby", "certificates-heading");
    expect(screen.getByRole("heading", { level: 2, name: record.album.heading })).toBeInTheDocument();
    const prints = document.querySelectorAll("[data-album-print]");
    const ribbons = document.querySelectorAll("[data-album-ribbon]");
    expect(prints).toHaveLength(scans);
    expect(prints.length + ribbons.length).toBe(total);
    for (const p of prints) {
      const button = within(p as HTMLElement).getByRole("button");
      expect(document.getElementById(button.getAttribute("commandfor")!)).toBeInstanceOf(HTMLDialogElement);
      const img = p.querySelector("img")!;
      expect(img.getAttribute("alt")).toBe("");
      expect(button.textContent).toMatch(/\S: \w/);
      expect(img.getAttribute("loading")).toBe("lazy");
      expect(img.getAttribute("src")).toMatch(/^\/_next\/image\?url=%2Fmedia%2Fcertificates%2F/);
    }
    for (const r of ribbons) expect(within(r as HTMLElement).queryByRole("button")).toBeNull();
    // Each rosette carries its own drawing, none twice.
    const drawn = [...ribbons].map((r) => r.querySelector("[data-scenery]")?.getAttribute("data-scenery"));
    expect(drawn.every(Boolean)).toBe(true);
    expect(new Set(drawn).size).toBe(drawn.length);
  });

  it("puts the newest first and gives an award its place", () => {
    const { prints } = buildWall();
    expect(prints[0]!.id).toBe("a-cockyhacks");
    expect(prints.find((p) => p.id === "a-code-to-give")!.place).toBe("2nd Place");
    expect(prints.find((p) => p.id === "jpmorgan")!.when).toBe("Feb 2023");
  });

  it("names the awards' scans by their entries (a-<entry id>), and every scanned entry's award is on the wall", () => {
    for (const e of careerEntries.filter((e) => e.award)) expect(achievements.map((a) => a.id)).toContain(`a-${e.id}`);
  });

  it("is where the Diary's stamps page links", () => {
    render(<Record />);
    const page = document.getElementById("diary-certificates")!;
    expect(within(page).getByRole("link", { name: record.album.link })).toHaveAttribute("href", `#${CERTIFICATES_ID}`);
  });
});
