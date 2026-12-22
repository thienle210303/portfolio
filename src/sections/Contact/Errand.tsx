"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CAT_H, CAT_W, CompanionCat } from "@/components/companion/CompanionCat";
import { cn } from "@/lib/cn";
import { glide } from "@/lib/glide";
import { caseStudyAnchorId } from "@/sections/CareerTree/anchors";
import { sameFigure } from "./answer-figures";

/**
 * The cats run the chat's errands (round 39, `design/round-39-errand/`).
 *
 * With an answer on the notepad Moon and Mi sit on its top edge (`PadCats`),
 * Mi with the paper it was found on, or without one when nothing was. A
 * clipping whose case study has a sheet in Work carries "Moon, take me there":
 * the page glides to that sheet while she walks along her errand slip, she
 * sits on it, and the number the clipping quotes is ringed. The page never
 * moves until that press; Stop, Escape or the visitor's own scroll ends it.
 *
 * These are drawings of the pair, not the roaming pair: while they are on
 * show the companion's own are hidden (`data-pad-cats`, `data-errand` on
 * `<html>`, globals.css), so there is never a second Moon. Visitors who sent
 * the cats to bed get no errands, only the plain "More on this in Work".
 */

const WALK_MS = 2200;
const STEP_MS = 70;
/** Where the sheet's top lands: under the header, with room for her to sit. */
const SHEET_TOP = 112;
const GAP = 16;

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------- on the pad -- */

export function PadCats({ found, moonAway }: { readonly found: boolean; readonly moonAway: boolean }) {
  // A frame after the answer, never in its own commit: drawn in that one they
  // made Safari lay the page out while the window was empty between promise and
  // answer, and it clamped the reader's scroll 203px up (round 39).
  const [ledge, setLedge] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setLedge(document.getElementById("ask-ledge")));
    return () => cancelAnimationFrame(frame);
  }, []);
  const node = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!node.current) return;
    const html = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => html.toggleAttribute("data-pad-cats", entry!.isIntersecting));
    observer.observe(node.current);
    return () => {
      observer.disconnect();
      html.removeAttribute("data-pad-cats");
    };
  }, [ledge]);

  if (!ledge) return null;
  return createPortal(
    <div ref={node} data-pad-pair="" className="pad-cats text-fg-muted">
      <span className={cn("block", moonAway && "invisible")}>
        <CompanionCat variant="grey" pose="sit" phase={0} blinking={!found} />
      </span>
      {found ? <i className="pad-scrap" /> : null}
      <span className="block -scale-x-100">
        <CompanionCat variant="tabby" pose="sit" phase={0} blinking={false} flick={found ? 0 : 1} facing={-1} />
      </span>
    </div>,
    ledge,
  );
}

/* ------------------------------------------------------------ the errand -- */

export interface ErrandRun {
  readonly sheetId: string;
  /** The clipping's words: which number to ring. */
  readonly passage: string;
  /** The turn's number, the chat's own ticket stub. */
  readonly number: number;
  /** The tab that was pressed, for the way back. */
  readonly from: HTMLElement;
}

export function errandSheet(sheetId: string): HTMLElement | null {
  return document.getElementById(caseStudyAnchorId(sheetId));
}

/** The scroll that puts the sheet under the header, and further when its
 *  number would otherwise be behind the slip. */
function landing(sheet: HTMLElement, slip: HTMLElement | null): number {
  const top = sheet.getBoundingClientRect().top - SHEET_TOP;
  const figure = sheet.querySelector("[data-sheet-figure]")?.getBoundingClientRect();
  const floor = window.innerHeight - (slip?.offsetHeight ?? 0) - GAP;
  return window.scrollY + Math.max(top, figure ? figure.bottom - floor : top);
}

export function Errand({ run, onEnd }: { readonly run: ErrandRun; readonly onEnd: () => void }) {
  const [arrived, setArrived] = useState(false);
  const [step, setStep] = useState(0);
  const [seat, setSeat] = useState<{ left: number; top: number } | null>(null);
  const [ringed, setRinged] = useState(false);
  const [startY] = useState(() => window.scrollY);
  /** Where the pressed tab was on screen, to come back to exactly that. */
  const [tabTop] = useState(() => run.from.getBoundingClientRect().top);
  const slip = useRef<HTMLDivElement>(null);
  const moon = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-errand", "");
    return () => html.removeAttribute("data-errand");
  }, []);

  // Focus follows the slip's one live control: Stop, then the way back.
  useEffect(() => button.current?.focus({ preventScroll: true }), [arrived]);

  // The walk. The landing is measured every frame: the page above can change
  // height as it is passed.
  useEffect(() => {
    const sheet = errandSheet(run.sheetId);
    if (!sheet || arrived) return;
    let frame = 0;
    const start = performance.now();
    const length = reduced() ? 0 : WALK_MS;
    const tick = (now: number) => {
      const t = length === 0 ? 1 : Math.min(1, Math.max(0, now - start) / length);
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      window.scrollTo({ top: startY + (landing(sheet, slip.current) - startY) * eased, behavior: "instant" });
      if (moon.current && slip.current) {
        moon.current.style.transform = `translateX(${8 + (slip.current.offsetWidth - CAT_W - 16) * t}px)`;
        // She takes the ink of whatever passes behind her, as the roaming pair do.
        const box = moon.current.getBoundingClientRect();
        const behind = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        moon.current.toggleAttribute("data-paper", behind?.closest(".bg-surface") != null);
      }
      setStep(Math.floor(Math.max(0, now - start) / STEP_MS) % 8);
      if (t < 1) frame = requestAnimationFrame(tick);
      else setArrived(true);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, arrived, startY]);

  // Arrived: her seat on the sheet's edge, in page coordinates so she scrolls
  // with it, and the ring round the number, when the clipping quotes it.
  useLayoutEffect(() => {
    const sheet = errandSheet(run.sheetId);
    if (!arrived || !sheet) return;
    const place = () => {
      const box = sheet.getBoundingClientRect();
      setSeat({ left: box.left + window.scrollX + box.width * 0.7, top: box.top + window.scrollY - CAT_H + 4 });
    };
    // Its first callback comes with the observing, so this places her too.
    const resized = new ResizeObserver(place);
    resized.observe(document.body);
    const figure = sheet.querySelector<HTMLElement>("[data-sheet-figure]");
    const quoted = figure !== null && sameFigure(run.passage, figure.textContent ?? "");
    figure?.toggleAttribute("data-ringed", quoted);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read from the page, once, on arrival
    setRinged(quoted);
    return () => {
      resized.disconnect();
      figure?.removeAttribute("data-ringed");
    };
  }, [run, arrived]);

  // The slip leaves with the focus on it, so hand it to what is being read.
  function leave() {
    const reading = arrived
      ? errandSheet(run.sheetId)?.querySelector<HTMLElement>("a[href]")
      : document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)?.closest<HTMLElement>("section");
    onEnd();
    if (!reading) return;
    if (!arrived) reading.tabIndex = -1;
    reading.focus({ preventScroll: true });
  }

  function back() {
    onEnd();
    const jump = () => window.scrollBy({ top: run.from.getBoundingClientRect().top - tabTop, behavior: "instant" });
    if (!glide(run.from, jump)) jump();
    run.from.focus({ preventScroll: true });
  }

  const leaveRef = useRef(leave);
  useEffect(() => {
    leaveRef.current = leave;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const scrolls = ["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"].includes(event.key);
      if (event.key === "Escape" || (!arrived && scrolls)) leaveRef.current();
    };
    const onScroll = () => leaveRef.current();
    document.addEventListener("keydown", onKey);
    if (!arrived) {
      window.addEventListener("wheel", onScroll, { passive: true });
      window.addEventListener("touchmove", onScroll, { passive: true });
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("touchmove", onScroll);
    };
  }, [arrived]);

  return createPortal(
    <div className="no-print">
      {seat ? (
        <span data-errand-moon="there" className="errand-seat text-fg-muted" style={seat}>
          <CompanionCat variant="grey" pose="sit" phase={0} blinking={false} />
        </span>
      ) : null}
      <div ref={slip} role="group" aria-label="Moon’s errand" className="errand-slip bg-surface text-fg">
        {arrived ? null : (
          <span ref={moon} data-errand-moon="walking" className="errand-walk text-fg-muted">
            <CompanionCat variant="grey" pose="walk" phase={step / 8} blinking={false} />
          </span>
        )}
        <span aria-hidden="true" className="errand-stub">
          No.
          <br />
          {String(run.number).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1 px-3.5 pt-2.5 pb-1.5">
          <p aria-hidden="true" className="font-mono text-[12px] leading-[1.3] font-bold tracking-(--tracking-caps) text-fg-muted uppercase">
            Moon’s errand
          </p>
          <p role="status" className="font-serif text-[17px] leading-[1.35] italic">
            {!arrived ? "On the way to Work…" : ringed ? "Here’s where I wrote that." : "Here’s the work it’s about."}
          </p>
          <div className="flex gap-[18px]">
            {arrived ? (
              <>
                <button key="back" ref={button} type="button" onClick={back} className="errand-act">
                  Back to my question
                </button>
                <button type="button" onClick={leave} className="errand-act">
                  Done
                </button>
              </>
            ) : (
              <button key="stop" ref={button} type="button" onClick={leave} className="errand-act">
                Stop here
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
