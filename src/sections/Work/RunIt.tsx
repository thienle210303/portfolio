"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { work } from "@/content/portfolio";

/**
 * The agents drawing on its case page, run step by step (round 34): the steps
 * are the project's own `workflow.after`, the lanes and the verdict its
 * drawing's. It is the workflow's shape, not a recorded run, and it shows
 * nothing the page does not already say (Thien: no more internal detail than
 * is published). The server renders the last step, which is also what a
 * reader without JavaScript or with reduced motion sees; Run it plays the
 * steps in even beats, ← and → step by hand. The beats are CSS keyed off
 * `data-step` (globals.css, "Run it").
 */
const BEAT_MS = 1400;
const noop = () => () => {};

export default function RunIt({
  steps,
  lanes,
  verdict,
}: {
  readonly steps: readonly string[];
  readonly lanes: readonly string[];
  readonly verdict: string;
}) {
  const last = steps.length;
  const [step, setStep] = useState(last);
  // True once hydrated (false in the server's HTML): the controls work then.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const [said, setSaid] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);

  const show = (n: number) => {
    const next = Math.max(1, Math.min(last, n));
    setStep(next);
    setSaid(`${next}. ${steps[next - 1]}`);
  };
  const stop = () => window.clearInterval(timer.current);
  const run = () => {
    stop();
    let n = 1;
    show(n);
    timer.current = window.setInterval(() => {
      n += 1;
      show(n);
      if (n >= last) stop();
    }, BEAT_MS);
  };

  return (
    <div className="run-it" data-step={step} data-end={step === last ? "" : undefined} style={{ "--n": last } as CSSProperties}>
      <div className="run-it-side">
        <ol className="run-it-steps" aria-label={work.run.steps}>
          {steps.map((label, i) => (
            <li key={label} data-on={i < step ? "" : undefined} aria-current={i === step - 1 ? "step" : undefined}>
              <span>{label}</span>
            </li>
          ))}
        </ol>
        {/* Below 1024 the list is a row of stops; this says the current one.
            A screen reader hears it change (it is said only on a change). */}
        <p className="run-it-now" aria-live="polite">
          <span aria-hidden="true">{`${step}. ${steps[step - 1]}`}</span>
          <span className="sr-only">{said}</span>
        </p>
        {/* Held invisible until it can work, so nothing moves when it can. */}
        <div className="run-it-controls" style={ready ? undefined : ({ visibility: "hidden" } as CSSProperties)}>
          <button type="button" className="run-it-go focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)" onClick={run}>
            {work.run.go}
          </button>
          <button
            type="button"
            className="run-it-step focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)"
            aria-label={work.run.back}
            aria-disabled={step === 1}
            onClick={() => {
              stop();
              show(step - 1);
            }}
          >
            ←
          </button>
          <button
            type="button"
            className="run-it-step focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)"
            aria-label={work.run.next}
            aria-disabled={step === last}
            onClick={() => {
              stop();
              show(step + 1);
            }}
          >
            →
          </button>
        </div>
      </div>

      <div aria-hidden="true" className="run-it-rig">
        <span className="ex-node run-it-from">retailer</span>
        <div className="run-it-lanes">
          {lanes.map((lane) => (
            <div key={lane} className="run-it-lane">
              <span>{lane}</span>
              <span className="run-it-wire">
                <i />
              </span>
            </div>
          ))}
          <span className="run-it-xcheck" />
        </div>
        <span className="ex-node ex-verdict run-it-verdict">{verdict}</span>
        <span className="run-it-sign">
          <i>{work.run.sign}</i>
          {work.run.signNote}
        </span>
      </div>
    </div>
  );
}
