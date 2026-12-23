import type { CSSProperties, ReactNode } from "react";
import { Drawing } from "@/components/scenery/Drawing";
import { journey } from "@/content/portfolio";
import { cn } from "@/lib/cn";
import { buildSkills, type ResolvedSkill } from "@/lib/skills";
import NhiSwing from "./NhiSwing";

const SKILLS = buildSkills();

/**
 * Where the board hangs each tag, in its 1440×900 frame: `top` is the tag's
 * top (Next's is above the frame, which has room there: globals.css,
 * `--by`), `width` its width, `tilt` its turn about its eyelets, and `eyes`
 * its eyelets, each at a fraction of the width with the string's `drop` from
 * where it ties on (its twig's tip, or the limb) to the tag's top; the 18px
 * on down to the eyelet is the paper's own. These are `journeySpots()` in
 * `scripts/draw-scenery.mjs` worked out once (`tests/sections/HangingTags.test.tsx`
 * holds them to it). In the content's order: Next first.
 *
 * Board units, not pixels (round 25): the board is 1440 units wide whatever
 * its width on screen, while the paper's own measures stay as they are.
 */
export const TAG_SPOTS = [
  { left: 1190, top: -150, width: 200, tilt: 1, eyes: [{ at: 0.5, drop: 28 }] },
  { left: 417, top: 504, width: 176, tilt: 1.5, eyes: [{ at: 0.3, drop: 21.4 }, { at: 0.7, drop: 54.2 }] },
  { left: 606, top: 430, width: 178, tilt: -1, eyes: [{ at: 0.5, drop: 14.6 }] },
  { left: 797, top: 458, width: 176, tilt: 0.5, eyes: [{ at: 0.5, drop: 17 }] },
  { left: 995, top: 374, width: 160, tilt: -2.5, eyes: [{ at: 0.5, drop: 15.1 }] },
  { left: 1175, top: 400, width: 166, tilt: -0.5, eyes: [{ at: 0.24, drop: 89.2 }, { at: 0.76, drop: 95.7 }] },
] as const;

/**
 * Each skill's paper (round 35, Thien's v2 boards): manila and kraft only, so
 * what tells them apart is the cut, the ruling and the eyelet, never a colour
 * (globals.css, "[data-kind]"). `kraft` is the paper's tone, from manila (0)
 * to kraft (100); `stamp` the date stamp's turn. Authored, not random.
 */
export const TAG_LOOKS = {
  next: { kraft: 5, stamp: 3 },
  scraping: { kraft: 90, stamp: -4 },
  fullstack: { kraft: 30, stamp: 4 },
  agents: { kraft: 60, stamp: -3 },
  models: { kraft: 0, stamp: 5 },
  teaching: { kraft: 15, stamp: -5 },
} as const;

/** A year as a small date stamp in the tag's ink, turned a little. */
function DateStamp({ text, turn }: { readonly text: string; readonly turn: number }) {
  return (
    <span data-date="" style={{ "--turn": `${turn}deg` } as CSSProperties}>
      {text}
    </span>
  );
}

/** The paper: its tone, its cut (per skill), and an eyelet where each string ties on. */
function Manila({
  kind,
  kraft,
  eyes,
  children,
}: {
  readonly kind: ResolvedSkill["id"];
  readonly kraft: number;
  readonly eyes: readonly { readonly at: number }[];
  readonly children: ReactNode;
}) {
  return (
    <div data-manila="" data-kind={kind} data-eyes={eyes.length} style={{ "--kraft": `${kraft}%` } as CSSProperties}>
      {eyes.map((eye) => (
        <span key={eye.at} aria-hidden="true" data-eyelet="" style={{ left: `${eye.at * 100}%` }} />
      ))}
      {children}
    </div>
  );
}

/** One skill's tag: its name and drawing, its tools, its year, and where I've used it as stamps (the links). */
function SkillPaper({ skill, eyes }: { readonly skill: ResolvedSkill; readonly eyes: readonly { readonly at: number }[] }) {
  const look = TAG_LOOKS[skill.id];
  return (
    <Manila kind={skill.id} kraft={look.kraft} eyes={eyes}>
      <div data-skill-head="" className="flex items-start justify-between gap-2">
        <h3 data-skill-name="" className="font-display text-[length:var(--step-2)] leading-[1.05] font-semibold tracking-(--tracking-display)">
          {skill.name}
        </h3>
        <Drawing name={`skill-${skill.id}`} className="shrink-0 text-fg-muted" />
      </div>
      <ul role="list" data-tools="" className="mt-1.5 grid font-mono text-[length:var(--step--1)] leading-snug text-fg-muted">
        {skill.tools.map((tool) => (
          <li key={tool} className="pl-[1.5ch] -indent-[1.5ch]">
            {tool}
          </li>
        ))}
      </ul>
      <span className="mt-2 block">
        <DateStamp text={skill.since} turn={look.stamp} />
      </span>
      <ul role="list" data-stamps="" className="mt-2 grid gap-1 border-t border-dashed border-rule pt-1.5">
        {skill.stamps.map((stamp) => (
          <li key={stamp.label}>
            <a
              href={stamp.href}
              data-stamp={stamp.external ? "out" : "in"}
              {...(stamp.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {stamp.label.slice(0, stamp.label.lastIndexOf(" ") + 1)}
              {/* The arrow keeps to the last word ("Give →"); only a 320 paper lets it drop (globals.css). */}
              <span data-last="">
                {stamp.label.slice(stamp.label.lastIndexOf(" ") + 1)}{" "}
                <span aria-hidden="true">{stamp.external ? "↗" : "→"}</span>
              </span>
              {stamp.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
          </li>
        ))}
      </ul>
    </Manila>
  );
}

/** The trunk's layers, masked from the top and cut inside the roots, which carry on to the ground. */
const TRUNK = "absolute inset-x-0 top-0 bottom-10 [mask-position:top] [mask-size:100%_auto]";

/**
 * The tags that hang from the Journey's oak, one per ticket, in board order.
 * Each paper is wrapped by its link, so the focus ring sits on the `<a>` and
 * is never cut by the paper's corners. The DoorDash ticket is two papers
 * joined at a perforation: the 2025 result links to its row, the 2026 stub to
 * the case study it came from (owner, 2026-10-20), which renders in that row.
 *
 * From 1280 each tag stands where the board hangs it, in a frame of 1440
 * board units whose left edge is the section's `--fx`; the strings are drawn
 * in globals.css (`[data-hanging-tags]`). Below 1280 it is one tree (round
 * 22): the crown's own trunk carries on down past the tags to its roots, and
 * each tag hangs by a string from a leafy bough of its own. The trunk stands
 * near the right edge on a phone, the tags in one column; from 640 it stands
 * in the middle and the boughs leave it in pairs, a tag each side (round 25).
 * globals.css lays all of it out: nothing here places a tag.
 *
 * Bé Nhi's swing (`NhiSwing`) hangs here too, so below 1280 the trunk runs
 * on past her to its roots; from 640 hers is the last bough on the right,
 * beside the fifth tag.
 *
 * `data-year` is the year the tag drops in when "Watch it grow" plays
 * (`GrowOak.tsx`): its first half's, so the DoorDash ticket comes with 2025.
 */
export default function HangingTags({ className }: { readonly className?: string }) {
  return (
    <div data-hanging-tags="" className={className}>
      <div aria-hidden="true" data-trunk="" className="no-print pointer-events-none absolute xl:hidden">
        <Drawing name="oak-trunk-moss" className={cn(TRUNK, "text-[color:var(--scene-moss)]")} />
        <Drawing name="oak-trunk" className={cn(TRUNK, "text-[color:var(--scene-bark)]")} />
        <Drawing name="oak-trunk-leaves" className={cn(TRUNK, "text-accent")} />
        <Drawing name="oak-roots" className="absolute inset-x-0 bottom-0 aspect-[240/156] text-[color:var(--scene-bark)]" />
        {/* "TL · 2018", cut where the trunk meets its roots (round 35). */}
        <Drawing name="oak-carving" className="oak-carving absolute text-[color:var(--twine)]" />
      </div>
      <ul role="list" aria-label={journey.tagsLabel}>
        {SKILLS.map((skill, i) => {
          const spot = TAG_SPOTS[i];
          const [e1, e2] = spot.eyes;
          return (
            <li
              key={skill.id}
              data-skill={skill.id}
              data-year={skill.year}
              data-strings={spot.eyes.length}
              style={
                {
                  // Board units, and each string's share that grows with the
                  // board: the rest of it is the 18px down to its eyelet.
                  "--x": spot.left,
                  "--y": spot.top,
                  "--w": spot.width,
                  "--tilt": `${spot.tilt}deg`,
                  "--e1": `${e1.at * 100}%`,
                  "--d1": e1.drop,
                  "--e2": `${(e2 ?? e1).at * 100}%`,
                  "--d2": (e2 ?? e1).drop,
                } as CSSProperties
              }
            >
              <span aria-hidden="true" data-bough="" className="no-print pointer-events-none absolute xl:hidden">
                <Drawing name="oak-bough" className="absolute inset-0 text-[color:var(--scene-bark)] [mask-size:100%_100%]" />
                <Drawing name="oak-bough-leaves" className="absolute inset-0 text-accent [mask-size:100%_100%]" />
              </span>
              <div>
                <SkillPaper skill={skill} eyes={spot.eyes} />
              </div>
            </li>
          );
        })}
      </ul>
      {/* Bé Nhi's swing: from 1280 on the oak's left limb, below it on a
          bough of its own under the last tag (globals.css). */}
      <NhiSwing copy={journey.swing} />
    </div>
  );
}
