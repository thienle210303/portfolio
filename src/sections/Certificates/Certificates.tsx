import type { CSSProperties } from "react";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { achievements, careerEntries, certifications, record } from "@/content/portfolio";
import { Drawing } from "@/components/scenery/Drawing";
import { resolved, type Achievement, type RibbonDrawing, type Certification, type RecordImage } from "@/types/portfolio";
import { ImageDialog } from "@/sections/Record/ImageDialog";
import { certificateMeta } from "@/sections/Record/Stamps";

/** The section's id: the header's slip and the Diary's stamps page land here. */
export const CERTIFICATES_ID = "certificates";
const HEADING_ID = "certificates-heading";

/** One print on the wall: a scan, what it is, and when. */
interface Print {
  readonly id: string;
  readonly image: RecordImage;
  /** The dialog's title and meta line. */
  readonly title: string;
  readonly meta: string;
  /** Under the print: who, what, when, a line each. An award's place is its tag. */
  readonly who: string;
  readonly what: string;
  readonly place?: string;
  readonly when?: string;
}

/** One with no scan: a rosette and words. */
interface Ribbon {
  readonly id: string;
  readonly name: string;
  readonly detail: string;
  readonly when?: string;
  readonly drawing?: RibbonDrawing;
}

/** An achievement's scan is its career entry's `award`, by the `a-<entry id>` naming. */
export function awardImage(a: Achievement): RecordImage | undefined {
  return careerEntries.find((e) => `a-${e.id}` === a.id)?.award;
}

/** "February 3, 2023" or "April 2023" → "Feb 2023". */
function shortDate(date: string | undefined): string | undefined {
  return date?.replace(/^([A-Z][a-z]{2})[a-z]*\s+(?:\d{1,2},\s*)?(\d{4})$/, "$1 $2");
}

/** Newest first. shortcut: Date.parse reads "Month D, YYYY" and "Month YYYY" in Node, where this renders; a range sorts last. */
function when(date: string | undefined): number {
  const t = date ? Date.parse(date) : NaN;
  return Number.isNaN(t) ? 0 : t;
}

export function buildWall(): { readonly prints: readonly Print[]; readonly ribbons: readonly Ribbon[] } {
  const certs: readonly Certification[] = certifications;
  const awards: readonly Achievement[] = achievements;
  const prints: (Print & { readonly at: number })[] = [];
  const ribbons: Ribbon[] = [];
  for (const c of certs) {
    const date = resolved(c.date);
    if (c.stamp) {
      prints.push({ id: c.id, image: c.stamp.image, title: c.name, meta: certificateMeta(c), who: c.issuer, what: c.name, when: shortDate(date), at: when(date) });
    } else {
      ribbons.push({ id: c.id, name: `${c.issuer} ${c.name}`, detail: c.issuer, drawing: c.ribbon });
    }
  }
  for (const a of awards) {
    const date = resolved(a.date);
    const image = awardImage(a);
    // "CockyHacks, ACM@USC — MentorHub": the event, then what we built.
    const [event = a.context, built] = a.context.split(" — ");
    if (image) {
      const meta = [a.context, date].filter(Boolean).join(" · ");
      prints.push({ id: a.id, image, title: a.title, meta, who: event.split(",")[0]!, what: built ?? event, place: a.title, when: shortDate(date), at: when(date) });
    } else {
      ribbons.push({ id: a.id, name: a.title, detail: a.context, when: date, drawing: a.ribbon });
    }
  }
  return { prints: prints.toSorted((x, y) => y.at - x.at), ribbons };
}

/** Each print a little crooked, never the same way twice (authored, not random). */
const TILTS = [-1.6, 1.2, -0.6, 0.9, -1.1, 1.5] as const;
const TAPES = [-3, 4, -2, 2, -4, -5] as const;
/** next/image's resized file, without next/image's client code (`DialogImage` says why). */
const WIDTHS = [384, 640, 828] as const;
const resized = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

/**
 * The certificates and awards (round 37, Thien: "This is achievement, nothing
 * to hide!"; v3 after "It looks dog shit" on a white box of stamps): a section
 * of the home page right after Work, on the sky. Each real scan is a print
 * taped up at its own shape; pressing it opens the scan in `ImageDialog` (the
 * Diary's island covers browsers without invoker commands, document-wide).
 * One with no scan is a rosette and words under the prints, never an empty
 * frame. Adding one to the content adds it here. Server-rendered.
 */
export default function Certificates() {
  const { album } = record;
  const { prints, ribbons } = buildWall();
  return (
    <Section id={CERTIFICATES_ID} labelledBy={HEADING_ID} tone="base" className="relative">
      <SectionHeading id={HEADING_ID} size="chapter" lead={<span className="font-serif italic">{album.lead}</span>}>
        {album.heading}
      </SectionHeading>

      <ul role="list" className="album-wall mt-10 grid grid-cols-2 items-start gap-x-5 gap-y-11 md:grid-cols-3 md:gap-x-7 lg:mt-12">
        {prints.map((p, i) => (
          <li key={p.id} data-album-print="" className="grid justify-items-start gap-2.5">
            <ImageDialog
              id={`album-${p.id}`}
              title={p.title}
              meta={p.meta}
              image={p.image}
              level={3}
              className="album-print block w-full text-left"
            >
              {/* The button's name; the print is a picture of it (the dialog's
                  image carries the full description). */}
              <span className="sr-only">{`${p.who}: ${p.what}`}</span>
              <span
                className="block bg-surface p-2"
                style={{ "--tilt": `${TILTS[i % TILTS.length]}deg`, "--tape": `${TAPES[i % TAPES.length]}deg` } as CSSProperties}
                data-album-paper=""
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- already next/image's resized file; next/image itself adds client JS (DialogImage.tsx) */}
                <img
                  src={resized(p.image.src, 640)}
                  srcSet={WIDTHS.map((w) => `${resized(p.image.src, w)} ${w}w`).join(", ")}
                  sizes="(min-width: 80rem) 22rem, (min-width: 48rem) 30vw, 45vw"
                  width={p.image.width}
                  height={p.image.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  // The scan's own ratio, held: a resized file rounds its height and would move the page by a fraction on load.
                  style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}
                  className="block h-auto w-full object-cover"
                />
              </span>
            </ImageDialog>
            <p className="pl-0.5">
              <span className="block font-display text-[length:var(--step-0)] leading-tight font-semibold text-fg">
                {p.place ? (
                  <span className="mr-1.5 inline-block -translate-y-px border-[1.5px] border-current px-1.5 pt-px align-middle font-mono text-[11px] leading-[1.3] font-bold tracking-[0.08em] text-accent uppercase">
                    {p.place}
                  </span>
                ) : null}
                <span className="inline-block">{p.who}</span>
              </span>
              <span className="mt-0.5 block font-mono text-[length:var(--step--1)] leading-snug text-balance text-fg-muted">{p.what}</span>
              {p.when ? <span className="block font-mono text-[length:var(--step--1)] leading-snug text-fg-muted">{p.when}</span> : null}
            </p>
          </li>
        ))}
      </ul>

      {ribbons.length > 0 ? (
        <ul role="list" className="mt-14 grid items-start gap-x-5 gap-y-5 md:grid-cols-3 md:gap-x-7">
          {ribbons.map((r) => (
            <li key={r.id} data-album-ribbon="" className="flex items-start gap-3">
              <span aria-hidden="true" className="album-rosette shrink-0 text-accent">
                {r.drawing ? <Drawing name={`ribbon-${r.drawing}`} className="absolute top-1 left-1 z-[1] size-8" /> : null}
              </span>
              <p>
                <span className="block font-display text-[length:var(--step-0)] leading-tight font-semibold text-fg">{r.name}</span>
                <span className="mt-0.5 block font-mono text-[length:var(--step--1)] leading-snug text-balance text-fg-muted">{r.detail}</span>
                {r.when ? <span className="block font-mono text-[length:var(--step--1)] leading-snug text-fg-muted">{r.when}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </Section>
  );
}
