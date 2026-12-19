import type { CSSProperties } from "react";
import { record } from "@/content/portfolio";
import { cn } from "@/lib/cn";
import {
  buildSlice,
  CARD_SLOTS,
  entryTitle,
  featuredEntries,
  KIND_WORD,
  KINDS,
  recordYearId,
  SLICE_CENTRE,
  startYear,
} from "@/lib/record";
import { Drawing } from "@/components/scenery/Drawing";
import { journeyEntryAnchorId } from "@/sections/CareerTree/anchors";
import { KindDot } from "./KindDot";
import { noBreak } from "./noBreak";

const SLICE = buildSlice();
const FEATURED = featuredEntries();
const YEARS = SLICE.rings.map((r) => r.year);

/** The slice's own box, wobble and bark included (board coordinates). */
const R = Math.ceil(SLICE.radius * 1.045 + 8);
const BOX = { x: SLICE_CENTRE.x - R, y: SLICE_CENTRE.y - R, size: 2 * R };

/**
 * How each pressed note is kept, by its place on the page (round 29): authored
 * like the oak's TAG_LOOKS, never random, so no two neighbours are kept the
 * same way. The paper's own shape says its kind (`data-kind`, globals.css):
 * Work a time card, Study an index card, a Milestone a ribbon's swallowtail.
 */
const MOUNTS = ["tape", "clip", "corners", "tape-corner", "tape"] as const;

const DOT_FILL = {
  work: "fill-(--kind-work)",
  learning: "fill-(--kind-learning)",
  milestone: "fill-(--kind-milestone)",
} as const;

/**
 * The left page under its heading: the tree slice, its legend, and the five
 * pressed highlights, laid out to the book's one height (round 38: every page
 * is the tallest entry's height, so page 1 may not be taller). Sized by the
 * page's own width (a container query, never the window's): from 432px of
 * page the caption sits over the slice in a column of its own and the notes
 * follow two to a row beside it; narrower, the slice is small beside its
 * caption and the notes two to a row under them; under 272px (a 320px
 * phone), one to a row, stepped left and right. Round 33's strings from note
 * to ring are gone: they needed the room the height no longer gives.
 *
 * Each ring is a link to its year's chapter in the book (`#record-<year>`): a
 * plain fragment, so it works with JavaScript off. The rings are painted
 * outermost first, so each annulus is its own hit area. Each card links to
 * its entry's page.
 */
export default function RecordPressed() {
  const caption = record.pressed.slice.replace("{first}", String(YEARS[0])).replace("{last}", String(YEARS.at(-1)));
  return (
    <div className="@container mt-4">
      <div
        data-pressed=""
        className="grid items-start gap-x-3 gap-y-5 @min-[27rem]:grid-cols-[minmax(0,10.5rem)_minmax(0,1fr)_minmax(0,1fr)] @min-[27rem]:gap-x-4"
      >
        {/* The caption over the slice, beside the first four notes (from 432px of
            page); narrower, the slice small beside its caption, the notes under. */}
        <div className="grid grid-cols-[minmax(0,1fr)_7.5rem] items-center gap-4 @min-[27rem]:row-span-2 @min-[27rem]:grid-cols-1">
        {/* The caption and its legend are one block. */}
        <div>
          <p className="text-[length:var(--step--1)] leading-snug text-fg-muted">{caption}</p>
          <ul
            role="list"
            aria-label="What the dots mean"
            className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[length:var(--step--2)] text-fg"
          >
            {KINDS.map((kind) => (
              <li key={kind} className="inline-flex items-center gap-1.5">
                <KindDot kind={kind} />
                {KIND_WORD[kind]}
              </li>
            ))}
          </ul>
        </div>

        <svg
          role="group"
          aria-label={`A tree slice, one ring per year from ${YEARS[0]} to ${YEARS.at(-1)}`}
          viewBox={`${BOX.x} ${BOX.y} ${BOX.size} ${BOX.size}`}
          className="record-slice block aspect-square w-full justify-self-center"
        >
          <circle cx={SLICE_CENTRE.x} cy={SLICE_CENTRE.y} r={SLICE.radius + 7} className="fill-(--bark-outer)" />
          <circle cx={SLICE_CENTRE.x} cy={SLICE_CENTRE.y} r={SLICE.radius + 3} className="fill-(--bark-inner)" />
          {SLICE.rings.toReversed().map((ring) => {
            const yi = SLICE.rings.indexOf(ring);
            const name =
              ring.count === 0
                ? `${ring.year}: nothing started`
                : `${ring.year}: ${ring.count} ${ring.count === 1 ? "entry" : "entries"}`;
            return (
              <a key={ring.year} href={`#${recordYearId(ring.year)}`} aria-label={name} className="record-ring">
                <title>{name}</title>
                <path
                  d={ring.d}
                  strokeWidth={0.9}
                  className={cn(yi % 2 ? "fill-(--wood-late)" : "fill-(--wood-early)", "stroke-(--wood-line)")}
                />
              </a>
            );
          })}
          <g aria-hidden="true" className="pointer-events-none">
            <circle cx={SLICE_CENTRE.x} cy={SLICE_CENTRE.y} r={4} className="fill-(--wood-line)" />
            {SLICE.dots.map((dot) => (
              <circle
                key={dot.entryId}
                cx={dot.x}
                cy={dot.y}
                r={dot.featured ? 5 : 3.4}
                strokeWidth={1.2}
                className={cn(DOT_FILL[dot.kind], "stroke-(--surface)")}
              />
            ))}
          </g>
        </svg>

        </div>

        <ul
          role="list"
          aria-label="Pressed: my best ones"
          className="grid grid-cols-2 gap-x-3 gap-y-5 @max-[17rem]:grid-cols-1 @min-[27rem]:contents"
        >
          {FEATURED.map((entry, i) => {
            const slot = CARD_SLOTS[i];
            const mount = MOUNTS[i % MOUNTS.length];
            return (
              <li
                key={entry.id}
                className={cn(
                  "record-card relative min-w-0 rotate-(--rot)",
                  // Two to a row: the odd one out sits in the middle (from 432px
                  // of page it falls under the slice, in the first column).
                  "@min-[17rem]:@max-[27rem]:odd:last:col-span-2 @min-[17rem]:@max-[27rem]:odd:last:w-[calc(50%-0.375rem)] @min-[17rem]:@max-[27rem]:odd:last:justify-self-center",
                  // One to a row: stepped left and right, like notes taped in by hand.
                  "@max-[17rem]:w-[82%] @max-[17rem]:even:justify-self-end",
                )}
                style={{ "--rot": `${slot.rot}deg` } as CSSProperties}
              >
                <a href={`#${journeyEntryAnchorId(entry.id)}`} className="group block" data-mount={mount}>
                  {mount === "tape" ? (
                    <span className="record-tape" aria-hidden="true" style={{ "--tape-rot": `${-slot.rot * 2}deg` } as CSSProperties} />
                  ) : mount === "tape-corner" ? (
                    <span className="record-tape record-tape-corner" aria-hidden="true" />
                  ) : mount === "clip" ? (
                    <Drawing name="paper-clip" className="record-clip" />
                  ) : (
                    <span className="record-corners" aria-hidden="true" />
                  )}
                  <span data-kind={entry.type} className="record-note block bg-surface px-3 pt-3.5 pb-3 sm:px-3.5">
                    <span className="flex flex-wrap items-center justify-between gap-x-2 font-mono text-[length:var(--step--2)] text-fg-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <KindDot kind={entry.type} />
                        {KIND_WORD[entry.type]}
                      </span>
                      <span>{startYear(entry)}</span>
                    </span>
                    <span className="mt-1 block font-display text-[length:var(--step-0)] font-semibold leading-tight text-fg group-hover:underline">
                      {noBreak(entryTitle(entry))}
                    </span>
                    <span className="mt-1 block text-[length:var(--step--1)] leading-snug text-fg-muted">
                      {entry.organization}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
