import { Fragment, type CSSProperties } from "react";
import { ExternalLink } from "@/components/ui/ExternalLink";
import type { Citation } from "@/lib/answers";
import type { PostLine, ReadPost, Ring } from "@/lib/job-post";
import { cn } from "@/lib/cn";
import { figureRuns } from "./answer-figures";

/**
 * A job post brought to the notepad (round 47, `design/round-47-job-post/`):
 * the post itself, taped in with what my content backs circled in pen, and my
 * note about the ring you chose. `@/lib/job-post` does the reading. Imported
 * only by `AskThisSite`, so it rides in the chat's lazy chunk.
 */

/** Which ring of which turn my note is about. */
export interface ChosenRing {
  readonly turnId: string;
  readonly ring: number;
}

interface PostPaperProps {
  readonly post: ReadPost;
  readonly turnId: string;
  readonly chosen?: number;
  readonly onChoose: (ring: number) => void;
}

/** Punctuation that must not part from the ring it touches: "Python," "(Rust". */
const TRAILING = /^[^\s\p{L}\p{N}([]+/u;
const LEADING = /[([/"“'‘]+$/u;

function Line({ line, turnId, chosen, onChoose }: Omit<PostPaperProps, "post"> & { readonly line: PostLine }) {
  return line.runs.map((run, i) => {
    const before = line.runs[i - 1];
    const after = line.runs[i + 1];
    if (run.ring === undefined) {
      // The punctuation either side is drawn with its ring, below.
      let text = run.text;
      if (before?.ring !== undefined) text = text.replace(TRAILING, "");
      if (after?.ring !== undefined) text = text.replace(LEADING, "");
      return <Fragment key={i}>{text}</Fragment>;
    }
    const ring = run.ring;
    const tail = after?.ring === undefined ? (after?.text.match(TRAILING)?.[0] ?? "") : "";
    // One punctuation run between two rings belongs to the first of them.
    const between = before && i > 1 && line.runs[i - 2]?.ring !== undefined && TRAILING.exec(before.text)?.[0] === before.text;
    const lead = before?.ring === undefined && !between ? (before?.text.match(LEADING)?.[0] ?? "") : "";
    return (
      <span key={i} className="whitespace-nowrap">
        {lead}
        <button
          type="button"
          aria-pressed={chosen === ring}
          data-ring={`${turnId}:${ring}`}
          onClick={() => onChoose(ring)}
          className="ask-ring"
          style={{ "--i": ring } as CSSProperties}
        >
          {run.text}
          <i aria-hidden="true" className="ask-ring-pen" />
        </button>
        {tail}
      </span>
    );
  });
}

export function PostPaper({ post, ...ring }: PostPaperProps) {
  return (
    // Not read out as it lands: it is the visitor's own post, and can be long.
    <div role="group" aria-label="Your job post" aria-live="off" className="ask-post bg-ground text-fg">
      <span aria-hidden="true" className="ask-tape" />
      {post.lines.map((line, i) => (
        <p key={i} data-kind={i === 0 && line.kind === "head" ? "title" : line.kind}>
          <Line line={line} {...ring} />
        </p>
      ))}
    </div>
  );
}

type TakeRing = (passage: Citation, from: HTMLElement) => boolean;

/** My note about the chosen ring, and the way to the next one. */
export function RingNote({
  rings,
  chosen,
  onNext,
  onTake,
  className,
}: {
  readonly rings: readonly Ring[];
  readonly chosen: number;
  readonly onNext: () => void;
  /** Sends Moon to the work's sheet; absent when the cats are in bed. */
  readonly onTake?: TakeRing;
  readonly className?: string;
}) {
  const ring = rings[chosen];
  if (!ring) return null;
  return (
    <div role="group" aria-label="My note on this ring" className={cn("ask-ring-note min-w-0", className)}>
      <div className="flex min-h-11 items-center justify-between gap-3 font-mono text-[12px] text-fg-muted">
        <span>
          {chosen + 1} of {rings.length}: {ring.name}
        </span>
        {rings.length > 1 ? (
          <button type="button" onClick={onNext} className="ask-quiet shrink-0">
            Next ring
          </button>
        ) : null}
      </div>
      {/* Every note lies in the one place, as tall as the tallest, so the next
          ring never moves the page or the button under the pointer. */}
      <div aria-live="polite" className="grid items-start">
        {rings.map((each, i) => (
          <Note key={each.name} ring={each} away={i !== chosen} onTake={onTake} />
        ))}
      </div>
    </div>
  );
}

function Note({ ring, away, onTake }: { readonly ring: Ring; readonly away: boolean; readonly onTake?: TakeRing }) {
  const moon = ring.sheetId !== undefined && onTake !== undefined;
  const label = (
    <span className="ask-clip-tab-paper">
      {moon ? "Moon, take me there" : ring.linkLabel}
      <span aria-hidden="true"> {ring.external ? "↗" : "→"}</span>
    </span>
  );
  return (
    <div
      data-away={away ? "" : undefined}
      className={cn("ask-clip relative col-start-1 row-start-1 min-w-0 bg-ground px-3.5 pt-4 pb-3 sm:px-4", away && "invisible")}
    >
      <span aria-hidden="true" className="ask-tape" />
      <p className="text-[15px] leading-[1.5] text-fg">
        {figureRuns(ring.text).map((run, i) =>
          run.figure ? (
            <span key={i} className="ask-figure">
              {run.text}
            </span>
          ) : (
            run.text
          ),
        )}
      </p>
      <p className="mt-2 font-mono text-[12px] leading-[1.45] text-fg-muted">
        <span className="ask-ink">From</span> <span>{ring.source}</span>
      </p>
      {ring.external ? (
        <ExternalLink href={ring.href} className="ask-clip-tab">
          {label}
        </ExternalLink>
      ) : (
        <a
          href={ring.href}
          className="ask-clip-tab"
          onClick={(event) => {
            if (!moon || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (onTake({ text: ring.text, source: ring.source, sheetId: ring.sheetId }, event.currentTarget)) event.preventDefault();
          }}
        >
          {label}
        </a>
      )}
    </div>
  );
}
