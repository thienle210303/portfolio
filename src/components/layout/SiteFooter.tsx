import { footerLine, profile } from "@/content/portfolio";

/**
 * Hardcoded rather than `new Date().getFullYear()` — computing the year
 * during render risks a server/client hydration mismatch if the page is
 * ever rendered right at a year boundary, and this route has no build-time
 * date injection to pull from instead. Bump this by hand when the year
 * turns over.
 */
const COPYRIGHT_YEAR = 2026;

/**
 * Server Component, no client islands. One line: copyright and the owner's
 * quip. Email and social links live in Contact, not here.
 *
 * `tone-contrast` stays because the strip is now the page's last contrast
 * surface: the companion's `syncTone` repoints the cats' ink there, and the
 * tone's contrast pairings (scripts/contrast.mjs) stay exercised. Aliases only.
 *
 * Round 29: the strip is the bank the page stands on (`.ground-foot`,
 * globals.css): its top edge is not ruled straight and the hero's bank grass
 * stands along it. Both are drawn in CSS from existing pieces and are
 * `aria-hidden` by nature (pseudo-elements with no text).
 */
export default function SiteFooter() {
  return (
    <footer className="ground-foot tone-contrast bg-ground text-fg">
      <div className="shell">
        {/* `tabular-nums`: the year sets in the default sans face, not the
            mono the rail's figures get — see the note on `.rail` in
            globals.css. */}
        <p className="py-4 text-[length:var(--step--1)] text-fg-subtle tabular-nums">
          © {COPYRIGHT_YEAR} {profile.name} <span aria-hidden="true">·</span> {footerLine}
        </p>
      </div>
    </footer>
  );
}
