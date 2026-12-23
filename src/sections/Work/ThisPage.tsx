import type { CSSProperties } from "react";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden";
import colophon from "@/content/colophon.json";
import { work } from "@/content/portfolio";
import { formatIsoDate } from "@/lib/content";

/**
 * Work's fifth sheet (round 34): this page as a case study of its own. Every
 * number is `src/content/colophon.json`, written by `pnpm colophon` from git
 * and the last unit, e2e, perf and Lighthouse runs; nothing here is typed.
 * The repo is a tree slice, one ring a week since the first commit, spaced by
 * that week's commits, so the dry weeks pack close. Server-rendered; the
 * drawings play when the sheet is seen (globals.css, "Work").
 */
const { repo, widths, unit, e2e, perf, lighthouse } = colophon;
const self = work.self;
const n = (x: number) => x.toLocaleString("en-US");

/** The slice's rings, computed once. */
const SLICE = (() => {
  const max = Math.max(...repo.weeks);
  let r = 8;
  const rings = repo.weeks.map((count) => {
    r += 1.6 + (count / max) * 11;
    return { r: Number(r.toFixed(1)), count };
  });
  // The box clears the bark's own stroke, or the slice is cut flat at its four sides.
  return { rings, outer: r + 4, box: r + 6 };
})();

/** A ruler's tick per width; a label only where it has room. */
const RULER = (() => {
  const lo = widths[0]!;
  const hi = widths.at(-1)!;
  let last = -100;
  return widths.map((w) => {
    const at = ((w - lo) / (hi - lo)) * 100;
    const label = at - last >= 14;
    if (label) last = at;
    return { w, at, label };
  });
})();

const SCORES = [lighthouse.performance, lighthouse.accessibility, lighthouse.bestPractices, lighthouse.seo] as const;
const checked = [unit.asOf, e2e.asOf, perf.asOf].sort()[0]!;

export default function ThisPage() {
  return (
    <article
      data-ink-root=""
      className="work-sheet work-self group relative bg-surface has-[.work-link:focus-visible]:outline-2 has-[.work-link:focus-visible]:outline-offset-[3px] has-[.work-link:focus-visible]:outline-(--ring-color)"
      style={{ "--tilt": "0.3deg" } as CSSProperties}
    >
      <span aria-hidden="true" className="work-clip" />
      <p className="work-block">
        <span>{self.place}</span>
        <span>{self.tag}</span>
      </p>
      <div className="work-body work-self-body">
        <div className="work-self-words">
          <h3 className="font-display text-[length:var(--step-2)] leading-tight font-semibold tracking-(--tracking-display) text-fg">
            <ExternalLink href={self.href} className="work-link focus-visible:outline-none">
              {self.title}
            </ExternalLink>
          </h3>
          <p className="work-big">
            {n(repo.commits)}
            <small> {self.commits.replace("{weeks}", String(repo.weeks.length))}</small>
          </p>
          <p className="font-mono text-[length:var(--step--1)] leading-snug text-fg-muted">{self.caption}</p>
          <span aria-hidden="true" className="work-more">
            {self.more} <span className="font-mono">↗</span>
          </span>
        </div>

        <figure className="work-self-slice">
          <svg
            aria-hidden="true"
            viewBox={`${-SLICE.box} ${-SLICE.box} ${SLICE.box * 2} ${SLICE.box * 2}`}
            className="self-slice"
          >
            <circle className="self-bark" r={SLICE.outer.toFixed(1)} />
            <circle className="self-pith" r="5" />
            {SLICE.rings.map((ring, i) => (
              <circle
                key={i}
                r={ring.r}
                data-dry={ring.count === 0 ? "" : undefined}
                data-now={i === SLICE.rings.length - 1 ? "" : undefined}
                style={{ "--i": i } as CSSProperties}
              />
            ))}
          </svg>
          <figcaption>{self.slice}</figcaption>
        </figure>

        <div className="work-self-checks">
          <dl className="self-checks">
            <div>
              <dt>{self.tests}</dt>
              <dd>
                <b>{n(unit.passed + e2e.passed)}</b> {self.pass}
                <span aria-hidden="true" className="self-okbar">
                  <i />
                </span>
                {n(unit.failed + e2e.failed)} {self.failed}
              </dd>
            </div>
            <div>
              <dt>{self.widths}</dt>
              <dd>
                <VisuallyHidden>{widths.join(", ")}</VisuallyHidden>
                <span aria-hidden="true" className="self-ruler">
                  {RULER.map((t) => (
                    <span key={t.w} style={{ left: `${t.at}%` }} data-w={t.label ? t.w : undefined} />
                  ))}
                </span>
                <span>× {self.themes}</span>
              </dd>
            </div>
            <div>
              <dt>{self.lighthouse}</dt>
              <dd>
                <span className="self-dials">
                  {SCORES.map((score, i) => (
                    <span key={self.scores[i]} className="self-dial">
                      <svg aria-hidden="true" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.9" />
                        <circle cx="18" cy="18" r="15.9" pathLength={100} data-score="" style={{ "--s": score } as CSSProperties} />
                      </svg>
                      <VisuallyHidden>{self.scores[i]} </VisuallyHidden>
                      {score}
                    </span>
                  ))}
                </span>
                {self.phone}
              </dd>
            </div>
            <div>
              <dt>{self.shift}</dt>
              <dd>
                <b>{perf.cls}</b>
                <span aria-hidden="true" className="self-level" />
                {perf.jsAtLoadKb} {self.js}
              </dd>
            </div>
          </dl>
          <p className="self-checked">
            {self.checked.replace("{checked}", formatIsoDate(checked)).replace("{lighthouse}", formatIsoDate(lighthouse.asOf))}
          </p>
        </div>
      </div>
    </article>
  );
}
