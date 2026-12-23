import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Courier_Prime, Newsreader } from "next/font/google";
import { cn } from "@/lib/cn";
import { careerEntries, education, profile, socialLinks, SITE_URL } from "@/content/portfolio";
import { buildCompanionFacts } from "@/lib/companion-facts";
import { OPEN_GRAPH_BASE, ROBOTS, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/seo";
import SkipLink from "@/components/layout/SkipLink";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import CompanionLoader from "@/components/companion/CompanionLoader";
import InkReveal from "@/components/ui/InkReveal";
import SiteAnalytics from "@/components/layout/SiteAnalytics";
import "./globals.css";

// Three faces, one job each. `--font-display` (globals.css) is an alias for
// Bricolage, so headings and body share it and the component sets the weight.
//
// - Bricolage Grotesque: display and body. A variable font, so no `weight`
//   list (every weight 200-800 is one file) and no `axes` (only `wght` ships).
// - Courier Prime: tags, dates and data. Static, so the weights used have to be
//   listed; 700 is what a `font-semibold` mono line resolves to. Every entry is
//   a file the visitor downloads.
// - Newsreader italic: the hero's italic lines (hint, tag backs, captions).
//   Every use is regular weight, so only 400 ships, not the variable file.
//   Never the Largest Contentful Paint, so it is not preloaded.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const courierPrime = Courier_Prime({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

const newsreader = Newsreader({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  display: "swap",
  preload: false,
  // next/font's own fallback is upright Times, slanted: wide enough to wrap a
  // line more and move the page when this lands. Ours is in globals.css.
  adjustFontFallback: false,
  fallback: ["Newsreader Italic Fallback"],
  variable: "--font-serif",
});

const title = SITE_TITLE;
// My positioning line, as the page says it — nothing added, nothing
// paraphrased into a new claim (src/lib/seo.ts).
const description = SITE_DESCRIPTION;

// Organisation names read from content rather than retyped, so neither
// drifts out of sync with the résumé if either changes.
const almaMater = education[0]?.institution;
// The most recent `work` entry by sortKey — i.e. the current employer,
// whoever that is — rather than a hardcoded id that would need updating
// by hand the day the employer changes.
const currentEmployer = careerEntries
  .filter((entry) => entry.type === "work")
  .sort((a, b) => (a.sortKey > b.sortKey ? -1 : 1))[0]?.organization;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: `%s · ${profile.name}`,
  },
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    url: "/",
    title,
    description,
  },
  twitter: {
    card: "summary_large_image",
  },
  // Indexed in production only: a Vercel preview says noindex (src/lib/seo.ts).
  robots: ROBOTS,
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  // Every entry is a real term from src/content/portfolio — the title,
  // the focus-area phrases, and the two organisations read from
  // careerEntries/education above (never retyped).
  keywords: [
    profile.name,
    profile.title,
    "Automation",
    "Developer Experience",
    "Performance",
    "AI Workflows",
    "Web Scraping",
    ...(currentEmployer ? [currentEmployer] : []),
    ...(almaMater ? [almaMater] : []),
  ],
};

// The browser's chrome takes the sky's top colour, so a phone's address bar
// continues the page: the morning by day, the dusk by night (`--sky`'s top
// stops in globals.css). Literals, because this is a meta tag, not CSS.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#dce6e2" },
    { media: "(prefers-color-scheme: dark)", color: "#1f3237" },
  ],
};

// Person structured data. Every field is sourced from src/content/portfolio;
// nothing here (no address, no invented handle) goes beyond what's on file.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE_URL,
  email: profile.email,
  jobTitle: profile.title,
  description: profile.positioning,
  sameAs: socialLinks
    .filter((link) => link.platform === "GitHub" || link.platform === "LinkedIn")
    .map((link) => link.href),
  // Omitted entirely if `education` is ever empty, rather than emitting a
  // broken/empty alumniOf — matches the "omit, never invent" content rule.
  ...(almaMater ? { alumniOf: { "@type": "CollegeOrUniversity", name: almaMater } } : {}),
  ...(currentEmployer ? { worksFor: { "@type": "Organization", name: currentEmployer } } : {}),
};

/**
 * Resolves the theme and stamps it on <html> before the browser paints, so a
 * night-theme visitor never sees a white flash on load. It has to be an inline
 * synchronous script in the document — anything deferred, hydrated or bundled
 * runs after first paint, which is exactly the frame this exists to prevent.
 *
 * Stored preference wins; with none, the OS preference is resolved here rather
 * than left to CSS, so the attribute is always concrete and the toggle only
 * ever has one state to read. globals.css keeps a `prefers-color-scheme`
 * fallback for the case where this script does not run at all.
 *
 * The trailing statement stamps `data-motion` on the same element for the
 * same reason `data-theme` has to be — the hero's load choreography
 * (globals.css, P2) animates the page's own `<h1>`, a Largest Contentful
 * Paint candidate, so the attribute that gates it must exist before first
 * paint or the animation would start a frame late and the LCP guard would be
 * fighting a flash instead of preventing one. It is unconditional, outside
 * the `try` above and never itself capable of throwing: whether the theme
 * read succeeded or the `catch` swallowed a `localStorage` failure, the hero
 * still gets its one entrance. The two real kill switches both live in CSS,
 * not here — see the block comment on the hero keyframes in globals.css.
 *
 * On the home page it also preloads the active theme's sky SVG, the hero's
 * Largest Contentful Paint: as a CSS background it is otherwise found only
 * after the stylesheet parses, and only this script knows the theme before
 * then. With no script, the CSS finds it as before.
 */
const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("theme"),t=s==="day"||s==="night"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"night":"day");document.documentElement.dataset.theme=t;if(location.pathname==="/"){var l=document.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.href="/scenery/sky-"+t+".svg";document.head.appendChild(l)}}catch(e){}document.documentElement.dataset.motion=""})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Scoped to this one element and required, not a workaround: THEME_SCRIPT
      // deliberately writes `data-theme` onto <html> before React hydrates, so
      // the server markup and the client DOM genuinely differ by that attribute
      // and always will. Suppression does not extend to any child, so a real
      // mismatch anywhere inside the tree still surfaces.
      suppressHydrationWarning
      className={cn(bricolage.variable, courierPrime.variable, newsreader.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="bg-ground text-fg">
        {/* P6's header-hairline sentinel: a 1px, off-flow, aria-hidden marker
            InkReveal's second observer watches to know whether the visitor
            is still at the very top of the page. It has to be `body`'s
            first child, ahead of the sticky header, so its geometric
            position is the actual document top rather than wherever the
            header's own box happens to end — the two are unrelated to each
            other on purpose: this element is never painted (1px, no
            content), it exists purely as an IntersectionObserver target. */}
        <div aria-hidden="true" data-scroll-sentinel className="pointer-events-none absolute left-0 top-0 h-px w-px" />
        <SkipLink />
        <SiteHeader />
        {/* tabIndex={-1} is load-bearing, not decoration. Fragment
            navigation only scrolls; it cannot move focus to a
            non-interactive element. Without this the skip link scrolls the
            page while leaving keyboard focus stranded where it was, which
            defeats the point of a skip link entirely. Verified by
            e2e/navigation.spec.ts. */}
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        {/* D1: facts computed once, on the server, from src/content/* — see
            src/lib/companion-facts.ts. The content arrays never reach the
            client chunk the cats ship in; only this small object does. */}
        <CompanionLoader facts={buildCompanionFacts()} />
        {/* The one reveal observer for the whole page — see that file's own
            doc comment for why its two jobs (section settles + the header
            hairline sentinel above) live in a single mount rather than two. */}
        <InkReveal />
        {/* Vercel Web Analytics + Speed Insights, and nothing on a preview or
            a local build — see that file for why the gate is `VERCEL_ENV`
            rather than `NODE_ENV`, and what breaks without it. */}
        <SiteAnalytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
