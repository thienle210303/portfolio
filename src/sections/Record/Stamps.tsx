import type { CSSProperties, ReactNode } from "react";
import { Drawing, type InkDrawing } from "@/components/scenery/Drawing";
import { certifications, record } from "@/content/portfolio";
import { resolved, type Certification, type RecordImage } from "@/types/portfolio";
import { ImageDialog } from "./ImageDialog";

const CERTS: readonly Certification[] = certifications;
/** Each stamp a little askew (the board's three, and a fourth). */
export const STAMP_TILT = [-5, 3, -3, 4];

/** The album, the section after Work (round 37). */
export const ALBUM_HREF = "#certificates";

/** A certificate's dialog line: issuer, platform, date. */
export function certificateMeta(c: Certification): string {
  return [c.issuer, c.via ? `via ${c.via}` : null, resolved(c.date)].filter(Boolean).join(" · ");
}

/**
 * One perforated postage stamp. With an image it is a button that opens the
 * scan (`ImageDialog`); without one (the album's empty mounts, round 37) it is
 * the same paper, dashed, and not a control.
 */
export function Stamp({
  id,
  title,
  meta,
  image,
  drawing,
  big,
  small,
}: {
  readonly id: string;
  readonly title: string;
  readonly meta: string;
  readonly image?: RecordImage;
  readonly drawing?: InkDrawing;
  readonly big: string;
  readonly small: ReactNode;
}) {
  const face = (
    <span className="record-stamp-paper flex aspect-[132/166] flex-col justify-between bg-surface @min-[34rem]:aspect-[132/150]">
      <span className={`flex min-h-0 flex-1 flex-col justify-between border p-2.5 @min-[34rem]:p-3 ${image ? "border-rule" : "border-dashed border-rule"}`}>
        {drawing ? <Drawing name={drawing} className="h-9 w-full shrink-0 text-accent @min-[34rem]:h-12" /> : <span aria-hidden="true" />}
        <span className="block">
          <span className="block font-display text-[length:var(--step-0)] font-semibold leading-none text-fg">{big}</span>
          <span className="mt-1 line-clamp-4 text-[length:var(--step--2)] leading-tight text-fg-muted">{small}</span>
        </span>
      </span>
    </span>
  );
  if (!image) return <span className="block w-[8.5rem]">{face}</span>;
  return (
    <ImageDialog id={id} title={title} meta={meta} image={image} className="record-stamp block w-[8.5rem] text-left @min-[34rem]:w-[11rem]">
      {face}
    </ImageDialog>
  );
}

/**
 * "Certificates I've collected": every certification that has an image, as a
 * perforated postage stamp with a line drawing of what it was about (round
 * 23: a bank's columns, a card with a key, code in brackets around a gear, a
 * cart; never an issuer's logo). Pressing one opens the certificate itself
 * (`ImageDialog`). A certification without an image (AT&T) gets no stamp here:
 * owner, 2026-10-21. It is in the album (`#certificates`, round 37, after Work),
 * which the page ends by linking to.
 */
export default function Stamps({ titleId }: { readonly titleId: string }) {
  const stamped = CERTS.filter((c) => c.stamp);
  return (
    <>
      <h3 id={titleId} className="font-serif text-[length:var(--step-2)] italic leading-tight text-fg">
        {record.certificates}
      </h3>
      <ul role="list" className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-9 @min-[34rem]:max-w-[26rem] @min-[34rem]:justify-start @min-[34rem]:gap-x-10">
        {stamped.map((c, i) => {
          const stamp = c.stamp!;
          return (
            <li key={c.id} className="rotate-(--tilt) stamp-lift" style={{ "--tilt": `${STAMP_TILT[i % STAMP_TILT.length]}deg` } as CSSProperties}>
              <Stamp
                id={`certificate-${c.id}`}
                title={c.name}
                meta={certificateMeta(c)}
                image={stamp.image}
                drawing={`stamp-${stamp.drawing}` as const}
                big={stamp.short}
                small={c.name}
              />
            </li>
          );
        })}
      </ul>
      <a
        href={ALBUM_HREF}
        data-album-link=""
        className="mt-8 inline-flex min-h-11 items-center self-start font-semibold text-accent underline underline-offset-4"
      >
        {record.album.link}
        <span aria-hidden="true">&nbsp;↑</span>
      </a>
    </>
  );
}
