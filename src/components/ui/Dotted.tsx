import { Fragment } from "react";
import { cn } from "@/lib/cn";

/**
 * "A · B · C" that never leaves a dot hanging at the end of a line. Each part
 * after the first carries its own dot in the gap before it; where a part
 * starts a new line the gap collapses and the dot falls outside the box, which
 * clips it. The dot is drawn, not text, so no words are ever cut. The parent must be the text's own block, with `DOTTED_BOX` on it.
 */
export const DOTTED_BOX = "[overflow-x:clip]";

export function Dotted({ parts }: { readonly parts: readonly string[] }) {
  return parts.map((part, i) => (
    <Fragment key={part}>
      {i > 0 ? <span className="[word-spacing:2ch]"> </span> : null}
      <span className={cn("relative inline-block", i > 0 && "before:absolute before:right-full before:mr-[1ch] before:content-['·']")}>
        {part}
      </span>
    </Fragment>
  ));
}
