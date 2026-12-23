"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { answer, NOTE_COUNT, SUGGESTED_QUESTIONS, type Answer, type Citation } from "@/lib/answers";
import { useCompanionMode } from "@/components/companion/companion-state";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Disclosure } from "@/components/ui/Disclosure";
import { Tabs } from "@/components/ui/Tabs";
import { cn } from "@/lib/cn";
import { POST_MAX, readJobPost, type ReadPost } from "@/lib/job-post";
import { caseStudyAnchorId } from "@/sections/CareerTree/anchors";
import {
  answerFilename,
  answerLiteral,
  describeAnswerLiteral,
  describeLiveAnswerLiteral,
  liveAnswerLiteral,
} from "./answer-code";
import { errandFirst, errandOf, figureRuns } from "./answer-figures";
import { Errand, errandSheet, PadCats, type ErrandRun } from "./Errand";
import {
  ASK_BUTTON,
  BRING_BUTTON,
  BRING_LABEL,
  BringIcon,
  CLEAR,
  COMPOSE_SIDE,
  HOW_LABEL,
  HOW_ROW,
  IdleThread,
  QUESTION_FIELD,
  QUESTION_INPUT,
  QUESTION_LABEL,
  QUESTION_LABEL_TEXT,
  QUESTION_PLACEHOLDER,
  QUESTION_ROW,
  QuestionSlip,
  Said,
  SHEET,
  SheetTop,
  THREAD_SIDE,
  TRY_BUTTON,
  TRY_LABEL,
  TRY_LIST,
  TRY_ROW,
  TRY_TAG,
  WINDOW,
} from "./ask-sheet";
import { PostPaper, RingNote, type ChosenRing } from "./JobPost";
import {
  SCORING_EXCERPT,
  SCORING_EXCERPT_FILENAME,
  SCORING_EXCERPT_SUMMARY,
  SCORING_MATH,
} from "./scoring-excerpt";

/**
 * "Ask this site" — a chat thread over the portfolio's own content. Through
 * round 15 this lived as a static import inside the AI Workflow Lab section;
 * rounds 16 and 17 put it behind an "Ask Thien" tab in the hero's code
 * artifact (deleted in round 20); since round 18
 * it lives in Contact, under "Ask me" (`#ask`), because a visitor
 * asking the record a question is making contact with less effort. Either
 * way it is reached by a dynamic `import()` (see `AskLoader.tsx`), so the
 * chat engine never rides along in the page's initial JavaScript.
 *
 * Round 21 lays it out as the postcard board's strip, two halves on one
 * sheet of paper: on the left, the heading `AskLoader` hands down and the
 * thread; on the right, the question line, a round Ask and "or try"
 * questions as small paper tags. Below 1024px the halves stack in that order.
 *
 * ## Paper, exchanged (round 24)
 *
 * The thread is my notepad (what I write on it sits on ruled lines) and each
 * turn is paper passing across it.
 * Your question arrives as a ticket stub in the compose side's own tint,
 * numbered by its place in the thread, your words in the hand of the tags.
 * My answer is written back under it: each sourced passage a clipping taped
 * in at a slight tilt, its source inked under it ("FROM …") and "More on this
 * in …" a tab on the clipping's edge; measured values in the passage
 * (`17 hours → 3 minutes`, `3M+`) are found by `./answer-figures.ts`, never
 * marked up in the content, and set in `--accent` mono. A live model's answer
 * is typed, not clipped, because it is composed prose. A decline stays plain.
 * Thinking is ink: three dots blotting in turn, and a still "writing…" under
 * reduced motion. Prose and Code are two index tabs on the answer's edge, and
 * the code view turns the answer over. Paper settles in as it arrives (CSS,
 * `.ask-*` in globals.css), never under reduced motion.
 *
 * ## Two engines, one thread
 *
 * `liveModeConfigured` (a prop, computed once server-side in `page.tsx` from
 * `ASK_LLM_API_KEY` / `ASK_LLM_MODEL` / `ASK_LLM_URL` — see
 * `src/lib/ask-live-config.ts`) decides which engine every turn in the
 * thread uses, for the life of the page load:
 *
 *  - **Off (the default, free mode):** `answer()` from `src/lib/answers.ts`
 *    runs synchronously in the browser. No network, no key. Every answer is
 *    a string the content layer produces — an authored field as written or
 *    a mechanical join of a record's fields — shown with its source. There is no generation step, so there is nothing to
 *    hallucinate with.
 *  - **On:** the visitor's question, and only the passages `answer()`
 *    retrieves for it, are POSTed to `/api/ask`, which hands them to a real
 *    model over one plain `fetch` call. That answer is composed prose, not a
 *    quoted sentence, and the thread labels it "Live model" so the
 *    distinction is never ambiguous. When retrieval itself finds nothing,
 *    the route declines before it ever calls the model — the thread shows
 *    that decline plainly, distinct from "Live model", because no model
 *    actually ran.
 *
 * The whole thread is component state, `useState` in this very component —
 * but since round 16 it is mirrored into a module-scoped cache (see
 * `threadCache` below) so that an unmount and remount — today, a client-side
 * trip to `/resume` and back — does not throw the conversation away. Nothing
 * is ever sent anywhere to persist it: a hard reload of the page still
 * starts a new conversation, exactly as it always did. See the doc comment on
 * `threadCache` for what does and does not survive, and why.
 *
 * ## The scroll window
 *
 * Round 12 (WP-K): the owner's report was literal — "if I click multiple
 * buttons it just keeps stacking up on the page" — because the thread used
 * to be an ordinary flow element, so the *page* grew by one turn's height
 * every time a question landed. `role="log"` now wraps the conversation
 * (`<ol aria-label="Conversation">` nests inside it, not the other way
 * round) and, once there is a turn in it, has one fixed height and scrolls
 * inside itself: a real chat-window feel, and one the page's own height no
 * longer answers to. Idle it is only as tall as the promise written on it
 * (round 25). See the JSX comment at the region itself for the heights and
 * why, and `ask-sheet.tsx` for the layout this file shares with `AskLoader`,
 * which is how the chat lands without moving the page. A "Clear
 * conversation" control (state only — nothing was ever persisted to begin
 * with) sits above it, visible only once there is something to clear, and
 * returns focus to the question field, the same "keep focus in hand"
 * contract every other action in this component already keeps.
 *
 * ## The second view
 *
 * An answer can also be read as the object it already is — the same strings,
 * rendered through the same CodeBlock the hero uses, as a TypeScript literal.
 * It is a flourish, and it is built to stay one: prose is the first tab and
 * the default, the code adds no field the prose card does not already show,
 * and it is generated from the engine's own output rather than from anything
 * new (see `./answer-code.ts`). Every turn in the thread owns its own `Tabs` instance
 * and its own `CodeBlock` filename (`answerFilename`), so more than one
 * turn's Code tab can be open at once without two panels colliding.
 *
 * The shared `Tabs` primitive carries it, for two reasons beyond the keyboard
 * support it already has tested. Tabs is the exact semantic — one thing, two
 * renderings, one at a time — where a `FilterGroup` radiogroup is for narrowing
 * a set and would have to invent a per-option count to fit its API. And Tabs
 * mounts only the active panel, so the view you are not reading is genuinely
 * gone from the DOM: a screen reader is never handed the same answer twice.
 *
 * ## An errand for the cats (round 39)
 *
 * One clipping in an answer whose case study has a sheet in Work (`errandOf`)
 * carries "Moon, take me there" in place of its section tab. See `Errand.tsx`.
 *
 * ## A job post (round 47)
 *
 * "Got a job post? Bring it here." swaps the question line for a box to paste
 * one in. It becomes a turn like any other: the post taped in with what my
 * content backs circled (`@/lib/job-post`), and my note on the chosen ring
 * under the window, or beside it where the sheet is two columns. It is read
 * here in both modes, never sent, so the line under the box is always true.
 *
 * ## "How this answers"
 *
 * One more disclosure, collapsed by default so it costs nothing for a visitor
 * who never opens it: the actual scoring loop from `answer()`, hand-copied in
 * `./scoring-excerpt.ts`, the same rule restated as notation, and — when live
 * mode is on — one further paragraph naming the one thing that changes: the
 * same retrieval, handed to a model instead of read straight off the page.
 */

const NOTHING_FOUND = "I haven’t written anything here that answers that, so I’d rather say so than guess.";

const POST_FOUND = "What I’ve worked with is circled, once each. The rest I haven’t written about here, so ask me.";
const POST_NONE = "Nothing in it is something I’ve written about here. Ask me anyway.";
const POST_EMPTY = "Nothing there yet. Paste the post first.";
const POST_PRIVATE = "It stays in your browser. Nothing is sent or saved.";
const circled = (count: number) => (count === 0 ? "nothing" : count === 1 ? "1 thing" : `${count} things`);

const LIVE_UPSTREAM_FAILED =
  "The live model didn't answer that time. Try again, or ask something else.";
const LIVE_RATE_LIMITED =
  "That's enough questions for the live model for a few minutes. Static answers below still work with no limit.";
const LIVE_NOT_CONFIGURED =
  "Live mode reported itself unavailable mid-conversation. The static engine below still works.";
const LIVE_NETWORK_FAILED =
  "I couldn't reach the live model. Try again.";

interface Props {
  /** Computed once, server-side, in `page.tsx`. Never mutates for the life
   *  of the page load. */
  readonly liveModeConfigured: boolean;
  /** "Ask me" and its note, rendered on the server by Contact and handed
   *  down through `AskLoader`, so it shows before the chat arrives. */
  readonly heading?: ReactNode;
}

/* -------------------------------------------------------------------------- */
/* Thread state                                                               */
/* -------------------------------------------------------------------------- */

type TurnAnswer =
  | { readonly kind: "pending" }
  | { readonly kind: "static"; readonly results: readonly Answer[] }
  | { readonly kind: "post"; readonly post: ReadPost }
  | { readonly kind: "live"; readonly grounded: boolean; readonly text: string; readonly citations: readonly Citation[] }
  | { readonly kind: "failed"; readonly message: string };

interface Turn {
  readonly id: string;
  readonly question: string;
  readonly answer: TurnAnswer;
}

/** The API's own response shape (`src/app/api/ask/route.ts`'s `AskApiResponse`),
 *  mirrored locally rather than imported — a client component importing from
 *  a Route Handler module would pull a `"nodejs"`-runtime file into the
 *  browser bundle's module graph, even for a type-only import in most
 *  bundler configurations. Kept in sync by `tests/api/ask.test.ts` pinning
 *  the route's real response shapes. */
type AskApiResponse =
  | { readonly ok: true; readonly grounded: true; readonly text: string; readonly citations: readonly Citation[] }
  | { readonly ok: true; readonly grounded: false; readonly text: string }
  | { readonly ok: false; readonly reason: "invalid" | "not-configured" | "rate-limited" | "upstream-failed" };

function isAskApiResponse(value: unknown): value is AskApiResponse {
  return typeof value === "object" && value !== null && "ok" in value;
}

/** `prefers-reduced-motion` skips the
 *  scroll window's smooth-scrolling and jumps straight to the newest turn
 *  instead. */
function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type AskFailureReason = Extract<AskApiResponse, { ok: false }>["reason"];

function failureMessage(reason: AskFailureReason): string {
  switch (reason) {
    case "rate-limited":
      return LIVE_RATE_LIMITED;
    case "not-configured":
      return LIVE_NOT_CONFIGURED;
    case "invalid":
    case "upstream-failed":
    default:
      return LIVE_UPSTREAM_FAILED;
  }
}

/** Last few live turns, as the compact shape `/api/ask` accepts for
 *  conversational context. Static-mode turns and declines carry nothing a
 *  model composed, so they are left out rather than sent as if they were. */
function recentHistory(turns: readonly Turn[]): Array<{ question: string; answer: string }> {
  return turns
    .filter((turn): turn is Turn & { answer: { kind: "live"; grounded: true; text: string } } =>
      turn.answer.kind === "live" && turn.answer.grounded,
    )
    .slice(-3)
    .map((turn) => ({ question: turn.question, answer: turn.answer.text }));
}

/* -------------------------------------------------------------------------- */
/* Answer views                                                               */
/* -------------------------------------------------------------------------- */

/**
 * The prose reading: quoted evidence, its source, and a way back to it.
 *
 * ## Why the link does not say "Read it in …"
 *
 * It used to, and that was a claim the corpus cannot keep. A document's
 * `sectionId` promises that the named section renders **the subject** the quoted
 * sentence belongs to — the role, the project, the stop — not that the sentence
 * itself is printed there, and for 38 of the 54 career and education documents it
 * is not (the measurement and the reason are on `Document.sectionId` in
 * `src/lib/answer-corpus.ts`). "Read **it** in Journey" names the sentence, so on
 * those answers the product was promising something the contract had already
 * disowned.
 *
 * "More on this in …" is true of all three cases this component renders: a
 * passage whose sentence is in the section it names, a passage whose subject is
 * there but whose sentence is not, and a passage with no section at all — which
 * renders no link, because there is nothing honest to point at. Both call sites
 * below use the same words for the same reason.
 *
 * `role="list"` is required, not decorative: Tailwind's preflight sets
 * `list-style: none` on every `ol`/`ul`, and Chromium (matching WebKit)
 * drops the implicit ARIA `list` role the moment native markers are gone,
 * unless a role is stated explicitly — the same fix every other list in this
 * codebase already carries (see `CaseStudy.tsx`'s `ProseList`). Without it,
 * `aria-label="Sourced answers"` has no role to attach an accessible name
 * to, and `getByRole("list", { name: "Sourced answers" })` — real assistive
 * tech's exact query shape, and `e2e/ask.spec.ts`'s — finds nothing.
 */
function ProseAnswers({ results, onTake }: { readonly results: readonly Answer[]; readonly onTake?: Take }) {
  const errand = onTake ? errandOf(results) : undefined;
  return (
    <ol role="list" aria-label="Sourced answers" className="ask-clips flex flex-col">
      {results.map((result, index) => (
        <li
          key={result.text}
          className="ask-clip relative min-w-0 bg-ground px-3.5 pt-4 pb-3 sm:px-4"
          style={{ "--i": index } as CSSProperties}
        >
          <span aria-hidden="true" className="ask-tape" />
          <p className="text-[15px] leading-[1.5] text-fg">
            <Figures text={result.text} />
          </p>
          <p className="mt-2 font-mono text-[12px] leading-[1.45] text-fg-muted">
            <span className="ask-ink">From</span> <span>{result.source}</span>
          </p>
          {result.sectionId !== undefined && result.sectionLabel !== undefined ? (
            <SectionTab
              sectionId={result.sectionId}
              sectionLabel={result.sectionLabel}
              errand={result === errand ? result : undefined}
              onTake={onTake}
            />
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** Sends Moon to a passage's sheet; false when there is no sheet to go to. */
type Take = (passage: Citation, from: HTMLElement) => boolean;

/**
 * "More on this in …" as an index tab on the edge of the paper it belongs to.
 * The paper tab is 26px to the eye on a 44px target; the arrow is drawn, not
 * read, so the link's name is the sentence alone.
 */
function SectionTab({
  sectionId,
  sectionLabel,
  errand,
  onTake,
}: {
  readonly sectionId: string;
  readonly sectionLabel: string;
  /** Set on the one clipping Moon can walk you from (round 39). */
  readonly errand?: Citation;
  readonly onTake?: Take;
}) {
  if (errand?.sheetId && onTake) {
    return (
      // A link to the sheet, so a new tab or a press she cannot answer still gets there.
      <a
        href={`#${caseStudyAnchorId(errand.sheetId)}`}
        className="ask-clip-tab"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (onTake(errand, event.currentTarget)) event.preventDefault();
        }}
      >
        <span className="ask-clip-tab-paper">
          Moon, take me there
          <span aria-hidden="true"> &rarr;</span>
        </span>
      </a>
    );
  }
  return (
    <a href={`#${sectionId}`} className="ask-clip-tab">
      <span className="ask-clip-tab-paper">
        More on this in {sectionLabel}
        <span aria-hidden="true"> &rarr;</span>
      </span>
    </a>
  );
}

/** A passage with its measured values found and set in `--accent` mono
 *  (`./answer-figures.ts`). The words are the passage exactly. */
function Figures({ text }: { readonly text: string }) {
  return (
    <>
      {figureRuns(text).map((run, index) =>
        run.figure ? (
          <span key={index} className="ask-figure">
            {run.text}
          </span>
        ) : (
          run.text
        ),
      )}
    </>
  );
}

/** The composed reading for a grounded live answer: the model's prose, typed
 *  rather than clipped because it is composed, then exactly the passages it
 *  was allowed to use, each with its source line and its tab, just as a
 *  clipping carries them. */
function LiveProseAnswer({
  text,
  citations,
  onTake,
}: {
  readonly text: string;
  readonly citations: readonly Citation[];
  readonly onTake?: Take;
}) {
  const errand = onTake ? errandOf(citations) : undefined;
  return (
    <div className="ask-typed">
      <p className="font-mono text-[14px] leading-[1.6] text-fg sm:text-[14.5px]">
        <Figures text={text} />
      </p>
      {citations.length > 0 ? (
        <div className="mt-4">
          <p className="eyebrow">Grounded in</p>
          <ul role="list" aria-label="Grounded in" className="mt-2 flex flex-col gap-1">
            {citations.map((citation) => (
              <li key={citation.text} className="flex flex-wrap items-center gap-x-3">
                <span className="py-1 font-mono text-[12px] leading-[1.45] text-fg-muted">
                  <span className="ask-ink">From</span> {citation.source}
                </span>
                {citation.sectionId !== undefined && citation.sectionLabel !== undefined ? (
                  <SectionTab
                    sectionId={citation.sectionId}
                    sectionLabel={citation.sectionLabel}
                    errand={citation === errand ? citation : undefined}
                    onTake={onTake}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

/** A component rather than an inline element so the literal is only built
 *  when this tab is the one being rendered. `.ask-back`: the answer turned
 *  over, for the data (globals.css). */
function CodeAnswer({
  question,
  results,
  filename,
}: {
  readonly question: string;
  readonly results: readonly Answer[];
  readonly filename: string;
}) {
  return (
    <div className="ask-back">
      <p className="eyebrow">This answer, as data</p>
      <p className="prose-measure mt-2 text-[length:var(--step--1)] leading-relaxed text-fg-muted">
        The exact sentences from the Prose tab, written out as the TypeScript object they already
        are.
      </p>
      <div className="mt-4">
        <CodeBlock
          code={answerLiteral(question, results)}
          filename={filename}
          summary={describeAnswerLiteral(results)}
        />
      </div>
    </div>
  );
}

function LiveCodeAnswer({
  question,
  grounded,
  text,
  citations,
  filename,
}: {
  readonly question: string;
  readonly grounded: boolean;
  readonly text: string;
  readonly citations: readonly Citation[];
  readonly filename: string;
}) {
  return (
    <div className="ask-back">
      <p className="eyebrow">This answer, as data</p>
      <p className="prose-measure mt-2 text-[length:var(--step--1)] leading-relaxed text-fg-muted">
        What the live model returned and what it was grounded in, written out as the TypeScript
        object they already are.
      </p>
      <div className="mt-4">
        <CodeBlock
          code={liveAnswerLiteral(question, grounded, text, citations)}
          filename={filename}
          summary={describeLiveAnswerLiteral(grounded, citations)}
        />
      </div>
    </div>
  );
}

/**
 * The honest mechanism, collapsed by default and shown once above the
 * thread rather than per turn — it explains the mechanism, not a result.
 */
function HowThisAnswers({ id, liveModeConfigured }: { readonly id: string; readonly liveModeConfigured: boolean }) {
  return (
    <Disclosure
      id={id}
      summary={<span className="eyebrow">{HOW_LABEL}</span>}
      expandLabel="Show the ranking code"
      collapseLabel="Hide the ranking code"
    >
      <div className="prose-measure">
        <p className="text-[length:var(--step--1)] leading-relaxed text-fg-muted">
          This is lexical retrieval: each candidate passage is scored by summing the IDF weight of
          every query term it contains — full weight if the term is in the passage text, 0.6&times;
          if it only matches the passage&rsquo;s label — then ranked by that score. It is not a
          language model on its own: there is no embedding and no generation step in this part —
          the excerpt below is the actual mechanism, not a retelling of one.
        </p>
        {liveModeConfigured ? (
          <p className="mt-3 text-[length:var(--step--1)] leading-relaxed text-fg-muted">
            Live mode changes exactly one thing: the same ranked passages are handed to a real
            model instead of quoted straight onto the page. The model sees only what retrieval
            found — nothing else about me, and nothing from outside this page — and is told to
            decline rather than guess when the passages don&rsquo;t actually answer the question.
          </p>
        ) : null}
        <p className="mt-3 text-[length:var(--step--1)] leading-relaxed text-fg-muted">
          A job post is read more strictly: a word is circled only when a job or project of mine
          names it, or it is one of a few phrases I matched to my work by hand.
        </p>
        <p className="mt-3 whitespace-pre-line font-mono text-[length:var(--step--1)] leading-relaxed text-fg">
          {SCORING_MATH}
        </p>
      </div>
      <div className="mt-4">
        <CodeBlock
          code={SCORING_EXCERPT}
          filename={SCORING_EXCERPT_FILENAME}
          summary={SCORING_EXCERPT_SUMMARY}
        />
      </div>
    </Disclosure>
  );
}

/* -------------------------------------------------------------------------- */
/* One turn                                                                    */
/* -------------------------------------------------------------------------- */

/** Thinking is ink: three dots blotting in turn after "writing", and under
 *  reduced motion a still "writing…" (the dots stop where they stand). */
function Writing() {
  return (
    <p className="ask-lined font-serif text-[17px] text-fg-muted italic">
      writing
      <span aria-hidden="true" className="ask-ink-dots">
        <span />
        <span />
        <span />
      </span>
    </p>
  );
}

/** A plain line on the notepad: the decline, a failure, nothing found. */
const PLAIN = "ask-lined text-[15px] text-fg-muted";

function TurnItem({
  turn,
  turnNumber,
  viewId,
  onTake,
  chosen,
  onChoose,
}: {
  readonly turn: Turn;
  readonly turnNumber: number;
  readonly viewId: string;
  readonly onTake?: (passage: Citation, from: HTMLElement, turnNumber: number) => boolean;
  /** The ring my note is about, when it is one of this turn's. */
  readonly chosen?: number;
  readonly onChoose: (choice: ChosenRing) => void;
}) {
  const take: Take | undefined = onTake && ((passage, from) => onTake(passage, from, turnNumber));
  const idPrefix = `${viewId}-answer-view-${turn.id}`;
  const filename = answerFilename(turnNumber);

  return (
    <li className="ask-turn min-w-0">
      <QuestionSlip number={turnNumber} label={turn.answer.kind === "post" ? "you brought" : undefined}>
        <span className="font-serif text-[17px] leading-snug text-fg italic">{turn.question}</span>
      </QuestionSlip>

      <div className="mt-2 min-w-0">
        {turn.answer.kind === "pending" ? (
          <>
            <Said />
            <div className="mt-1">
              <Writing />
            </div>
          </>
        ) : turn.answer.kind === "failed" ? (
          <>
            <Said />
            <p className={`${PLAIN} mt-1`}>{turn.answer.message}</p>
          </>
        ) : turn.answer.kind === "post" ? (
          <>
            <Said>
              <span className="font-mono text-[12px] text-fg-muted">
                <span className="whitespace-nowrap">read your post,</span>{" "}
                <span className="whitespace-nowrap">circled {circled(turn.answer.post.rings.length)}</span>
              </span>
            </Said>
            <p className="ask-lined mt-1 font-serif text-[17px] text-fg italic">
              {turn.answer.post.rings.length === 0 ? POST_NONE : POST_FOUND}
            </p>
            <PostPaper
              post={turn.answer.post}
              turnId={turn.id}
              chosen={chosen}
              onChoose={(ring) => onChoose({ turnId: turn.id, ring })}
            />
          </>
        ) : turn.answer.kind === "static" ? (
          turn.answer.results.length === 0 ? (
            <>
              <Said />
              <p className={`${PLAIN} mt-1`}>{NOTHING_FOUND}</p>
            </>
          ) : (
            <Tabs
              variant="index"
              lead={
                <Said>
                  {/* What the search did, counted (round 39). */}
                  <span className="font-mono text-[12px] text-fg-muted">
                    <span className="whitespace-nowrap">read {NOTE_COUNT} notes,</span>{" "}
                    <span className="whitespace-nowrap">kept {turn.answer.results.length}</span>
                  </span>
                </Said>
              }
              label="Answer view"
              idPrefix={idPrefix}
              tabs={[
                { id: "prose", label: "Prose", panel: <ProseAnswers results={turn.answer.results} onTake={take} /> },
                {
                  id: "code",
                  label: "Code",
                  panel: (
                    <CodeAnswer question={turn.question} results={turn.answer.results} filename={filename} />
                  ),
                },
              ]}
            />
          )
        ) : !turn.answer.grounded ? (
          <>
            <Said>
              <span className="font-mono text-[12px] text-fg-muted">declined: nothing to ground it in</span>
            </Said>
            <p className={`${PLAIN} mt-1`}>{turn.answer.text}</p>
          </>
        ) : (
          <Tabs
            variant="index"
            lead={
              <Said>
                <span className="ask-ink font-mono text-accent">Live model</span>
              </Said>
            }
            label="Answer view"
            idPrefix={idPrefix}
            tabs={[
              {
                id: "prose",
                label: "Prose",
                panel: <LiveProseAnswer text={turn.answer.text} citations={turn.answer.citations} onTake={take} />,
              },
              {
                id: "code",
                label: "Code",
                panel: (
                  <LiveCodeAnswer
                    question={turn.question}
                    grounded={turn.answer.grounded}
                    text={turn.answer.text}
                    citations={turn.answer.citations}
                    filename={filename}
                  />
                ),
              },
            ]}
          />
        )}
      </div>
    </li>
  );
}

/* -------------------------------------------------------------------------- */
/* The thread                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * The thread, hoisted out of the component on purpose.
 *
 * Through round 17 this component's only mount was the "Ask Thien" tab of the
 * hero code artifact (deleted in round 20), and `Tabs` (src/components/ui/Tabs.tsx) renders only the
 * active panel — so looking at another tab and coming back was a real
 * unmount and remount, and component state alone would have eaten the
 * conversation. Since round 18 it mounts once, in Contact's `#ask`, and
 * stays mounted for as long as the home page is; the case that still
 * unmounts it is the one below. Module scope survives it.
 *
 * What that module scope does and does not survive is worth being exact
 * about, because it is not simply "a page load": a hard reload (typing the
 * URL again, hitting the browser's reload button) tears down the whole JS
 * module graph and does clear it — a fresh conversation, same as always.
 * But `/` and `/resume` link to each other with `next/link`
 * (`BusinessCard.tsx`'s "Résumé", `resume/page.tsx`), and the App Router's client-side
 * navigation between two routes in the same build does *not* reload the
 * page or reset the webpack module registry — so `threadCache` (and
 * whatever conversation is in it) survives a `/` → `/resume` → `/` round
 * trip intact. That is a deliberate trade, not an oversight: treating a
 * same-build route change as a fresh session would mean re-fetching and
 * re-evaluating this module's own dynamically-imported chunk for no reason
 * other than the visitor glanced at the résumé, and the thread is transient
 * scratch state, not anything sensitive, so there is nothing at risk in
 * letting it ride along.
 *
 * This repo's lint config (`react-hooks/globals`, `react-hooks/immutability`
 * — the React Compiler's rules) refuses to let component or hook *body* code
 * touch a module-scoped value directly, because that is a side effect whose
 * timing the render model no longer controls once the compiler may memoize
 * or reorder things. An effect body is a different story — it already runs
 * outside that model, on its own schedule, which is why the thread-mirroring
 * effect a little further down is allowed to assign into
 * `threadCache.turns` directly. `updateTurn`,
 * below, is the case the linter actually blocks: a plain function invoked
 * from component-body event handlers, but one that also needs to keep
 * writing long after this component has unmounted, resolving `askLive`'s
 * fetch. `writeCachedTurns` is how it gets there — a plain top-level
 * function, which the linter doesn't consider "component or hook" code at
 * all. Every read of the current thread, from anywhere, still goes through
 * `threadCache.turns` directly; only a write from component-body code is
 * funneled through it.
 */
const threadCache: { turns: readonly Turn[]; nextId: number } = {
  turns: [],
  nextId: 0,
};

/** Assigns the next thread into the cache and hands it back, so a caller can
 *  turn around and pass the same array to `setTurns` in one line. */
function writeCachedTurns(turns: readonly Turn[]): readonly Turn[] {
  threadCache.turns = turns;
  return turns;
}

/**
 * Mints the next turn id and advances the counter, both against the cache
 * rather than a per-mount `useRef`. A `useRef(0)` here would reset to 0 on
 * every mount, but the thread restored from `threadCache.turns` keeps its
 * old ids -- so the very first question asked after a remount would mint
 * `turn-0` again, colliding with the `turn-0` already sitting in the
 * restored thread. That collision is a duplicate React key at the call site
 * (`<TurnItem key={turn.id}>`), which makes React reconcile the two turns
 * against one fiber and lose or share the per-turn "Answer view" `Tabs`
 * state between them -- and, in live mode, makes `updateTurn(id, ...)` match
 * *both* turns, so one response overwrites an already-answered turn as well
 * as the pending one it was actually meant for. Counting from the cache
 * instead means the id space is as durable as the thread it labels.
 */
function nextCachedTurnId(): string {
  const id = `turn-${threadCache.nextId}`;
  threadCache.nextId += 1;
  return id;
}

/** Empties the module-scoped thread. The component's own "Clear
 *  conversation" control calls this; tests call it between cases. */
export function clearThreadCache(): void {
  threadCache.turns = [];
  threadCache.nextId = 0;
}

export default function AskThisSite({ liveModeConfigured, heading }: Props) {
  const fieldId = useId();
  const threadId = useId();
  const viewId = useId();
  const fieldRef = useRef<HTMLInputElement | null>(null);
  /** The scroll window itself — see the scroll-to-bottom effect below. */
  const logRef = useRef<HTMLDivElement | null>(null);

  const [query, setQuery] = useState("");
  /** The box for a job post, in place of the question line while it is open. */
  const [pasting, setPasting] = useState(false);
  const [post, setPost] = useState("");
  const [postMissing, setPostMissing] = useState(false);
  const [chosen, setChosen] = useState<ChosenRing | null>(null);
  const postRef = useRef<HTMLTextAreaElement | null>(null);
  /** What to do once the box has opened or closed: its fields swap places. */
  const swapped = useRef<(() => void) | null>(null);
  useEffect(() => {
    swapped.current?.();
    swapped.current = null;
  }, [pasting]);
  const [turns, setTurns] = useState<readonly Turn[]>(() => threadCache.turns);
  /** The idle notepad's height, taken as the first question is asked: where
   *  the window's unfolding starts from (`ask-unfold`, globals.css). */
  const [unfoldFrom, setUnfoldFrom] = useState<number | null>(null);
  /** The whole sheet's height then, held while the window unfolds
   *  (`ask-hold`): the suggestion asked leaves at once, and a page briefly
   *  shorter pulls a reader near its end up with it. */
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [holdAt, setHoldAt] = useState<number | null>(null);

  // Mirror every thread change into module scope, so the next mount starts
  // from where this one left off. Deliberately an effect rather than a write
  // inside `ask()`: `updateTurn` and `askLive` both mutate turns too, and
  // this way there is exactly one place that has to stay in sync.
  useEffect(() => {
    threadCache.turns = turns;
  }, [turns]);

  /** Moon's errand, while one is running. Cats sent to bed run none. */
  const [errand, setErrand] = useState<ErrandRun | null>(null);
  const awake = useCompanionMode() === "roam";

  const isBusy = turns.some((turn) => turn.answer.kind === "pending");

  // Runs after every commit that touches `turns` — a turn being added *and*
  // a pending turn resolving into its answer both replace the array, so an
  // answer that lands taller than the question it followed still ends up
  // fully in view rather than clipped at the scroll window's edge from the
  // moment the question was asked.
  //
  // `logRef.current.scrollTo(...)` rather than `lastTurn.scrollIntoView(...)`
  // on purpose, and this is not a stylistic choice: `scrollIntoView` walks
  // *every* scrollable ancestor in the containing-block chain, including the
  // page itself, and — verified directly in a real browser, not assumed —
  // Chromium's algorithm for a target inside a nested `overflow:auto` box
  // will happily satisfy "bring it into view" by scrolling the *page* by
  // several thousand pixels instead of (or as well as) the inner box,
  // whenever the inner box alone wouldn't make the target visible in the
  // outer viewport. That is exactly the failure mode this window exists to
  // end: a click that yanks the whole page around. `Element.scrollTo()` is
  // scoped to the single scrolling box it is called on and never touches an
  // ancestor, so the page's own scroll position is now untouched by asking
  // a question, full stop. Smooth under ordinary motion, instant (`"auto"`)
  // under `prefers-reduced-motion`.
  //
  // It lands on the newest turn's *top*, not the log's bottom (round 22): an
  // answer taller than the window used to arrive scrolled to its last line,
  // so you read the end of it first. The log is `relative`, so a turn's
  // `offsetTop` is measured from the log itself.
  useEffect(() => {
    if (turns.length === 0) return;
    const node = logRef.current;
    const newest = node?.querySelector<HTMLElement>(":scope > ol > li:last-child");
    if (!node || !newest) return;
    node.scrollTo({ top: newest.offsetTop, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [turns]);

  /**
   * On a touch screen (round 22). Focusing the field after a tap opens the
   * keyboard, which nobody asked for; and stacked, the thread sits above the
   * question line, so the answer arrived off screen. So a touch ask leaves
   * focus alone (closing the keyboard after a typed one) and brings the
   * thread's top under the header when it is not already in view. A mouse or
   * keyboard ask keeps the field focused and never moves the page.
   */
  function afterAsk() {
    if (!window.matchMedia("(pointer: coarse)").matches) {
      fieldRef.current?.focus({ preventScroll: true });
      return;
    }
    fieldRef.current?.blur();
    const node = logRef.current;
    if (!node) return;
    const { top } = node.getBoundingClientRect();
    const header = 72;
    if (top >= header && top < window.innerHeight * 0.4) return;
    window.scrollTo({ top: window.scrollY + top - header - 64, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function handleClear() {
    clearThreadCache();
    setTurns([]);
    setUnfoldFrom(null);
    setHoldAt(null);
    setChosen(null);
    // Nothing was persisted to begin with, so "clear" is just resetting this
    // component's own state — but focus still needs somewhere sensible to
    // land, and the question field is exactly where a visitor who just
    // cleared the thread would want to start typing again.
    (fieldRef.current ?? postRef.current)?.focus();
  }

  /** The first turn opens the notepad: remember how tall it was idle. */
  function holdIdle() {
    if (turns.length > 0) return;
    setUnfoldFrom(logRef.current?.offsetHeight ?? null);
    setHoldAt(sheetRef.current?.offsetHeight ?? null);
  }

  function openPost() {
    swapped.current = () => postRef.current?.focus();
    setPasting(true);
  }

  function closePost(then: () => void) {
    swapped.current = then;
    setPasting(false);
    setPostMissing(false);
  }

  function readPost() {
    if (isBusy) return;
    const read = readJobPost(post);
    if (read.lines.length === 0) {
      setPostMissing(true);
      postRef.current?.focus();
      return;
    }
    holdIdle();
    const id = nextCachedTurnId();
    const count = read.lines.length;
    setTurns((prev) => [
      ...prev,
      { id, question: `a job post, ${count} ${count === 1 ? "line" : "lines"}`, answer: { kind: "post", post: read } },
    ]);
    setChosen(read.rings.length > 0 ? { turnId: id, ring: 0 } : null);
    setPost("");
    closePost(afterAsk);
  }

  /** On to the next ring, brought to the middle of the window (never the page). */
  function nextRing(turnId: string, ring: number) {
    setChosen({ turnId, ring });
    const node = logRef.current;
    const mark = node?.querySelector<HTMLElement>(`[data-ring="${turnId}:${ring}"]`);
    if (!node || !mark) return;
    const top = node.scrollTop + mark.getBoundingClientRect().top - node.getBoundingClientRect().top;
    node.scrollTo({ top: top - node.clientHeight / 2, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  // Writes through the module cache rather than through `setTurns`'s updater
  // callback, and that is load-bearing, not a style choice: this is the
  // resolution of `askLive`'s fetch, which can land long after a navigation
  // has unmounted this instance. A `setState` dispatched on an unmounted
  // component in React 18+ is silently dropped before the fiber tree is ever
  // re-rendered, which means an updater *function* passed to it is never
  // invoked either — so a version of this that computed the next array from
  // `prev` inside `setTurns(prev => ...)` would only ever run while mounted,
  // and a live answer that arrives after the visitor has looked away would
  // vanish, leaving that turn stuck on its "pending" spinner forever once
  // they switch back. `threadCache.turns` is instead treated as the one
  // authoritative copy: it is always current (the effect above keeps it in
  // step with `turns` on every render this component is mounted for), so
  // computing the next value from it and assigning back to it works whether
  // or not a component instance exists to receive it. `setTurns` is still
  // called after, as a no-op if this instance is gone and a real update if
  // it is still mounted and watching. If the visitor cleared the thread
  // first (`handleClear`, below), `threadCache.turns` is already `[]` by the
  // time a late `updateTurn` call lands, `id` no longer matches anything in
  // it, and `.map` returns that same empty array unchanged — so a late
  // arrival can never resurrect a cleared conversation. The assignment back
  // into `threadCache.turns` happens inside `writeCachedTurns`, a plain
  // top-level function — see the doc comment above `threadCache` for why
  // this can't be written inline here, in the component's own body.
  function updateTurn(id: string, next: TurnAnswer) {
    const updated = threadCache.turns.map((turn) => (turn.id === id ? { ...turn, answer: next } : turn));
    setTurns(writeCachedTurns(updated));
  }

  async function askLive(id: string, question: string, historySoFar: readonly Turn[]) {
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history: recentHistory(historySoFar) }),
      });

      let data: unknown;
      try {
        data = await response.json();
      } catch {
        updateTurn(id, { kind: "failed", message: LIVE_UPSTREAM_FAILED });
        return;
      }

      if (!isAskApiResponse(data)) {
        updateTurn(id, { kind: "failed", message: LIVE_UPSTREAM_FAILED });
        return;
      }

      if (!data.ok) {
        updateTurn(id, { kind: "failed", message: failureMessage(data.reason) });
        return;
      }

      updateTurn(
        id,
        data.grounded
          ? { kind: "live", grounded: true, text: data.text, citations: data.citations }
          : { kind: "live", grounded: false, text: data.text, citations: [] },
      );
    } catch {
      updateTurn(id, { kind: "failed", message: LIVE_NETWORK_FAILED });
    }
  }

  function ask(question: string) {
    const trimmed = question.trim();
    if (trimmed === "" || isBusy) return;

    setQuery("");
    setChosen(null);
    holdIdle();

    const id = nextCachedTurnId();

    if (!liveModeConfigured) {
      const results = errandFirst(answer(trimmed));
      setTurns((prev) => [...prev, { id, question: trimmed, answer: { kind: "static", results } }]);
    } else {
      // The side effect (the fetch) happens outside the state updater, using
      // `turns` as captured by this render — a state updater function must
      // stay pure, or React (StrictMode's double-invoke, or a future
      // concurrent-render replay) can fire the network call twice for one
      // question. `isBusy` already prevents a second `ask()` from running
      // while one is in flight, so `turns` here is exactly the history that
      // existed before this question.
      const historySoFar = turns;
      setTurns((prev) => [...prev, { id, question: trimmed, answer: { kind: "pending" as const } }]);
      void askLive(id, trimmed, historySoFar);
    }

    // Keep focus in the input rather than wherever the triggering control
    // was (a suggestion button, or the field itself after submit) — a chat
    // thread invites a follow-up, and the visitor should be able to type one
    // without reaching for the mouse. Not on a touch screen: see `afterAsk`.
    afterAsk();
  }

  // A question already asked leaves the suggestions (round 25): offering it
  // again read as if nothing had happened. Clearing the thread brings them back.
  const asked = new Set(turns.map((turn) => turn.question));
  const suggestions = SUGGESTED_QUESTIONS.filter((question) => !asked.has(question));
  const open = turns.length > 0;

  function take(passage: Citation, from: HTMLElement, number: number): boolean {
    if (!passage.sheetId || !errandSheet(passage.sheetId)) return false;
    setErrand({ sheetId: passage.sheetId, passage: passage.text, number, from });
    return true;
  }

  const latest = turns.at(-1)?.answer;
  const answered = latest?.kind === "static" || latest?.kind === "live" || latest?.kind === "post";
  const found =
    latest?.kind === "static"
      ? latest.results.length > 0
      : latest?.kind === "post"
        ? latest.post.rings.length > 0
        : latest?.kind === "live" && latest.grounded;

  /** My note on the chosen ring. Drawn twice and shown once: under the window
   *  where the sheet stacks, beside it where the sheet is two columns. */
  function note(className: string) {
    const index = turns.findIndex((turn) => turn.id === chosen?.turnId);
    const read = turns[index]?.answer;
    if (!chosen || read?.kind !== "post") return null;
    const { rings } = read.post;
    return (
      <RingNote
        rings={rings}
        chosen={chosen.ring}
        onNext={() => nextRing(chosen.turnId, (chosen.ring + 1) % rings.length)}
        onTake={awake ? (passage, from) => take(passage, from, index + 1) : undefined}
        className={className}
      />
    );
  }

  return (
    // The sheet is `ask-sheet.tsx`'s, the same boxes `AskLoader` holds this
    // place with, so the chat landing does not move the page. `data-ask-chat`
    // is what the e2e suite measures against that placeholder.
    <div
      ref={sheetRef}
      data-ask-chat=""
      data-held={holdAt !== null ? "" : undefined}
      style={holdAt !== null ? ({ "--ask-held": `${holdAt}px` } as CSSProperties) : undefined}
      className={SHEET}
    >
      {awake && answered ? <PadCats found={found === true} moonAway={errand !== null} /> : null}
      {errand ? <Errand run={errand} onEnd={() => setErrand(null)} /> : null}
      <div className={THREAD_SIDE}>
        <SheetTop
          heading={heading}
          liveModeConfigured={liveModeConfigured}
          clear={
            // Always laid out, shown once there is a turn (round 22): it used
            // to arrive as a row of its own, and the thread jumped down by
            // 44px on the first question. Until then it is invisible, inert
            // and hidden from assistive tech, so there is nothing to find.
            <button
              type="button"
              onClick={handleClear}
              inert={!open}
              aria-hidden={!open || undefined}
              aria-label="Clear conversation"
              className={cn(CLEAR, "transition-colors duration-200 hover:text-accent", !open && "invisible")}
            >
              Clear
            </button>
          }
        />

        {/*
          The notepad's window (`.ask-window`, globals.css). Idle, it is as
          tall as the promise written on it. The first question opens it to one
          fixed height (most of a phone's screen, `min(26rem, 60svh)`; 23rem
          from 1024), paper unfolding from the idle height in about 200ms, at
          once under reduced motion; from then on it stays that height however
          many questions are asked (round 12: "if I click multiple buttons it
          just keeps stacking up on the page"), and a new turn lands at its
          top. Round 25 (my call) reverses round 22's "one size before and
          after the first question": idle, a fixed window was mostly blank
          paper, and on a phone 17rem showed about 130px of an answer.

          `role="log"` announces new turns politely without repeating the
          old ones. `tabIndex={0}` only once there is something to scroll,
          which gives the region its own tab stop without trapping focus;
          the field's `aria-controls` points here.

          Round 24: the window is my notepad; what I write on it sits on ruled
          lines (`.ask-lined`).
        */}
        <div
          ref={logRef}
          id={threadId}
          role="log"
          aria-label="Conversation thread"
          aria-live="polite"
          tabIndex={open ? 0 : undefined}
          data-open={open ? "" : undefined}
          style={unfoldFrom !== null ? ({ "--ask-from": `${unfoldFrom}px` } as CSSProperties) : undefined}
          className={WINDOW}
        >
          {open ? (
            <ol role="list" aria-label="Conversation" className="flex flex-col gap-6 pt-2 pb-4">
              {turns.map((turn, index) => (
                <TurnItem
                  key={turn.id}
                  turn={turn}
                  turnNumber={index + 1}
                  viewId={viewId}
                  onTake={awake ? take : undefined}
                  chosen={chosen?.turnId === turn.id ? chosen.ring : undefined}
                  onChoose={setChosen}
                />
              ))}
            </ol>
          ) : (
            <IdleThread liveModeConfigured={liveModeConfigured} />
          )}
        </div>

        {note("@min-[44rem]/ask:hidden")}

        <div className={HOW_ROW}>
          <HowThisAnswers id={`${viewId}-how-this-answers`} liveModeConfigured={liveModeConfigured} />
        </div>
      </div>

      {/* The question line, the round Ask, and "or try" questions as paper tags. */}
      <div className={COMPOSE_SIDE}>
        {note("hidden @min-[44rem]/ask:block")}
        {pasting ? (
          <form
            className="flex flex-col gap-1.5"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              readPost();
            }}
          >
            <label htmlFor={`${fieldId}-post`} className={QUESTION_LABEL}>
              The job post
            </label>
            <textarea
              id={`${fieldId}-post`}
              ref={postRef}
              value={post}
              onChange={(event) => {
                setPost(event.target.value);
                setPostMissing(false);
              }}
              maxLength={POST_MAX}
              placeholder="Paste it here"
              aria-describedby={`${fieldId}-post-note`}
              aria-invalid={postMissing || undefined}
              className="ask-post-box"
            />
            <p id={`${fieldId}-post-note`} role="status" className="font-mono text-[12px] leading-[1.45] text-fg-muted">
              {postMissing ? POST_EMPTY : POST_PRIVATE}
            </p>
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => closePost(() => fieldRef.current?.focus())} className="ask-quiet">
                Ask a question
              </button>
              <button
                type="submit"
                disabled={isBusy}
                className={cn(
                  ASK_BUTTON,
                  "transition-colors duration-200 hover:border-accent hover:text-accent active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50",
                )}
              >
                Read it
              </button>
            </div>
          </form>
        ) : (
          <form
            className={QUESTION_ROW}
            onSubmit={(event) => {
              event.preventDefault();
              ask(query);
            }}
          >
            <div className={QUESTION_FIELD}>
              <label htmlFor={fieldId} className={QUESTION_LABEL}>
                {QUESTION_LABEL_TEXT}
              </label>
              {/* Not `disabled` while a live request is in flight, on purpose:
                  a disabled input is auto-blurred by the browser, which would
                  throw focus out of the visitor's hands mid-request. `ask()`
                  no-ops while `isBusy`, so Enter here is inert rather than
                  queuing a second question; the Ask button shows the state. */}
              <input
                id={fieldId}
                ref={fieldRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={open ? "Ask a follow-up" : QUESTION_PLACEHOLDER}
                aria-controls={threadId}
                className={QUESTION_INPUT}
              />
            </div>
            <button
              type="submit"
              disabled={isBusy}
              className={cn(
                ASK_BUTTON,
                "transition-colors duration-200 hover:border-accent hover:text-accent active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              Ask
            </button>
          </form>
        )}

        {/* With a post on the notepad, its rings are what to try next. */}
        {!pasting && latest?.kind !== "post" && suggestions.length > 0 ? (
          <div className={TRY_ROW}>
            <span className={TRY_LABEL}>or try</span>
            <ul role="list" aria-label="Try asking" className={TRY_LIST}>
              {suggestions.map((question) => (
                <li key={question}>
                  <button
                    type="button"
                    onClick={() => ask(question)}
                    disabled={isBusy}
                    className={cn(TRY_BUTTON, "disabled:cursor-not-allowed disabled:opacity-50")}
                  >
                    <span className={cn(TRY_TAG, "transition-colors duration-200 group-hover:text-accent")}>
                      {question}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {pasting ? null : (
          <button type="button" onClick={openPost} className={BRING_BUTTON}>
            <BringIcon />
            {turns.some((turn) => turn.answer.kind === "post") ? "Bring another job post" : BRING_LABEL}
          </button>
        )}
      </div>
    </div>
  );
}
