import type { Metadata } from "next";
import Link from "next/link";
import { TICKET_CLASSES, TicketFace } from "@/components/ui/Ticket";
import { Tag } from "@/components/ui/Tag";
import { navItems } from "@/content/portfolio";

/**
 * A page that isn't here. Server-rendered, in my voice, on the same sky: a
 * field tag nobody filled in, taped to the page, and the way back in, the
 * site's five parts as the nav names them. Not indexed, and with no canonical (the layout's would
 * point a search engine at the home page as if this were it).
 */
export const metadata: Metadata = {
  title: "Not here",
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

/** The hero's field tag rule. */
const RULE = "my-2.5 border-t-[1.5px] border-dashed border-fg";

export default function NotFound() {
  return (
    <div className="tone-base section-ground flex min-h-[calc(100svh-var(--header-h,0px))] flex-col">
      <div className="shell flex w-full flex-1 flex-col justify-center gap-12 py-16 lg:flex-row-reverse lg:items-center lg:justify-between">
        {/* My field tag's own form (FieldTag.tsx), blank but for its number.
            Taped, not hung: a line has to be strung between two things that
            stand. */}
        <div aria-hidden="true" className="relative w-full max-w-[17rem] rotate-2 lg:mr-16 lg:max-w-[20rem]">
          <Tag className="px-6 pt-9 pb-7 font-mono text-[length:var(--step--1)] leading-[1.75]">
            <p className="font-bold">Field tag No. 404</p>
            <div className={RULE} />
            <dl className="grid grid-cols-[11ch_1fr] gap-y-1">
              {["Name", "Native to", "Habitat"].map((label) => (
                <div key={label} className="contents">
                  <dt className="text-fg-muted">{label}</dt>
                  <dd className="mb-1.5 border-b border-rule" />
                </div>
              ))}
            </dl>
            <div className={RULE} />
            <p className="grid grid-cols-[11ch_1fr] font-bold">
              <span>Status</span>
              <span>Not here</span>
            </p>
          </Tag>
          <span className="record-tape top-1 -left-4 w-16 -rotate-45" />
          <span className="record-tape top-1 -right-4 w-16 rotate-[42deg]" />
        </div>

        <div className="grid gap-8">
        <div className="grid max-w-[34rem] gap-3">
          <h1 className="font-display text-[length:var(--step-chapter)] leading-[1.05] font-bold tracking-[-0.02em] text-balance text-fg">
            Nothing hangs here.
          </h1>
          <p className="text-[length:var(--step-1)] text-pretty text-fg-muted">
            This page isn&apos;t on my line. Maybe the link was old, or a letter slipped. Everything I&apos;ve written is on one page:
          </p>
        </div>

        <nav aria-label="The site" className="grid gap-4">
          <ul role="list" className="flex flex-wrap gap-x-6 gap-y-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/#${item.sectionId}`}
                  className="inline-flex min-h-11 items-center font-semibold text-fg underline decoration-rule underline-offset-4 transition-colors duration-200 hover:text-accent hover:decoration-current"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/" className={`${TICKET_CLASSES} self-start font-semibold`}>
            <TicketFace>Back to the site</TicketFace>
          </Link>
        </nav>
        </div>
      </div>
    </div>
  );
}
