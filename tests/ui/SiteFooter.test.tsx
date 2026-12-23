import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import SiteFooter from "@/components/layout/SiteFooter";
import { footerLine, profile, socialLinks } from "@/content/portfolio";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("SiteFooter", () => {
  // Round 44: the analytics note is gone, so production reads like every build.
  it.each(["production", "preview", undefined])("is one line everywhere (VERCEL_ENV %o)", (value) => {
    vi.stubEnv("VERCEL_ENV", value);
    const { container } = render(<SiteFooter />);
    expect(footerLine).toBe("Two cats reviewed this code. Both approved.");
    expect(container.querySelector("footer")?.textContent).toBe(`© 2026 ${profile.name} · ${footerLine}`);
  });

  it("hides the `·` divider from screen readers", () => {
    const { container } = render(<SiteFooter />);
    expect([...container.querySelectorAll('[aria-hidden="true"]')].map((el) => el.textContent)).toEqual(["·"]);
  });

  it("has no email or social links", () => {
    const { container } = render(<SiteFooter />);
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    for (const link of socialLinks) {
      expect(container.querySelector(`a[href="${link.href}"]`)).toBeNull();
    }
    expect(container.querySelectorAll("a")).toHaveLength(0);
  });
});
