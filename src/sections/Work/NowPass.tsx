import type { CSSProperties } from "react";
import { Dotted, DOTTED_BOX } from "@/components/ui/Dotted";
import ExternalLink from "@/components/ui/ExternalLink";
import { now, work } from "@/content/portfolio";
import { NOW_PASS_ID, nowAsOfLabel } from "@/lib/now";
import { caseStudyAnchorId } from "@/sections/CareerTree/anchors";
import type { NowItem } from "@/types/portfolio";

/** Each ticket hangs a little crooked, never the same way twice. */
const TILTS = ["-0.8deg", "0.6deg", "-0.4deg", "0.9deg", "-0.6deg"] as const;

/**
 * Round 36 (Thien: "for those current in stack … have it clearly more
 * highlight on the page"). Work opens with what I am doing now: kitchen order
 * tickets tucked under the pass's rail, the object the site is named for (the
 * pass holds the orders still being made; a ticket comes down when it ships).
 * One ticket per `now.items` entry, no figures (those live on the sheets).
 * Server only, plain links.
 */
export default function NowPass({ headingId }: { readonly headingId: string }) {
  return (
    // The box is the container: under 20rem (a 320 phone) the rail holds one
    // ticket a row, so a name is never cut.
    <div className="now-pass-box mt-8 lg:mt-10">
      <ul id={NOW_PASS_ID} aria-labelledby={headingId} className="now-pass scroll-mt-20">
        {now.items.map((item, i) => (
          <li key={item.id}>
            <Ticket item={item} n={i + 1} tilt={TILTS[i % TILTS.length]!} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Ticket({ item, n, tilt }: { readonly item: NowItem; readonly n: number; readonly tilt: string }) {
  const go = "now-ticket-go inline-flex min-h-11 items-center self-start font-semibold text-accent underline underline-offset-4";
  return (
    <article className="now-ticket bg-surface text-fg" style={{ "--tilt": tilt } as CSSProperties}>
      <p className="now-ticket-no">
        <span>{work.now.no.replace("{n}", String(n).padStart(2, "0"))}</span>
        <span>{nowAsOfLabel(item.since)} –</span>
      </p>
      <h3 className="font-display text-[length:var(--step-2)] leading-[1.05] font-semibold tracking-(--tracking-display)">
        {item.name}
      </h3>
      <p className={`font-mono text-[length:var(--step--1)] leading-snug text-fg-muted ${DOTTED_BOX}`}>
        <Dotted parts={item.role.split(" · ")} />
      </p>
      <p className="font-serif text-[length:var(--step-0)] leading-snug text-pretty italic">{item.about}</p>
      <p className="now-ticket-stamp">{item.status}</p>
      {item.project ? (
        <a href={`#${caseStudyAnchorId(item.project)}`} className={go}>
          <span>
            {work.now.see}
            <span aria-hidden="true" className="ml-1.5 inline-block">
              ↓
            </span>
          </span>
        </a>
      ) : item.link ? (
        <ExternalLink href={item.link.href} className={go}>
          {/* One flex item, its arrow an inline block: the underline stays under the words. */}
          <span>
            {item.link.label}
            <span aria-hidden="true" className="ml-1.5 inline-block font-mono font-normal">
              ↗
            </span>
          </span>
        </ExternalLink>
      ) : (
        <p className="mt-auto pt-3 font-mono text-[length:var(--step--1)] text-fg-muted">{work.now.none}</p>
      )}
    </article>
  );
}
