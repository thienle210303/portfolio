@AGENTS.md

# Thien Le — Portfolio

Single-page Next.js 16 (App Router) portfolio. Full stack rationale and command
reference: [README.md](README.md).

## Non-negotiables

- **pnpm only** — never introduce an npm/yarn lockfile.
- TypeScript is strict; keep it that way.
- Tailwind v4 is configured via `@theme` in CSS — there is no
  `tailwind.config.js`. Don't create one.
- No database, no CMS, no component library. Every component under
  `src/components` and `src/sections` is bespoke — don't reach for a
  dependency to replace one without discussing it first.
- The postcard's lead form (name plus an email or phone, and an optional note
  since round 32, Thien's call: ruled lines under the pair, 1,000 characters,
  plain text, in my own copy of the lead only) sends
  through Resend and nothing else; it never opens the visitor's mail app. When
  `RESEND_API_KEY` / `CONTACT_TO_EMAIL` / `CONTACT_FROM_EMAIL` aren't all set
  (read at build time, see `.env.example`) or a send fails, it says so in
  first person and offers my address with a copy button. That is intentional,
  not a bug. A send is confirmed by a "SENT" rubber-stamp impression
  (`SentStamp.tsx`; round 24): in the picture's empty sky, left of the sun and
  clear of the pines and the heading, where the postcard's two sides stand side
  by side, and on the address side under the confirmation line where they
  stack. It is never over a word, a field or a control, it is `aria-hidden`
  (the status line carries the meaning), and its worn ink is a mask
  (`stamp-wear`) that only CSS uses. Email or phone is one requirement, said
  before they try: one `*`, one bracket down the pair's side and one note ("One is enough, both
  is fine.") under it, and a miss is still one error about the pair. The two
  fields are two whole lines, each the form's full width, at every width
  (round 25: side by side they were 100–150px each).
  **The thank-you.** When `CONTACT_REPLY_FROM` is also set (optional, off by
  default: an address on a domain verified in Resend; the shared
  `onboarding@resend.dev` sender can only mail my own inbox, so leave it unset
  until the site has a domain), a visitor who left an email gets a short static
  thank-you from `Thien Le <that address>` after my own copy has sent,
  replying to my inbox. It never repeats anything the visitor typed, not even
  their name (the form would otherwise be a relay for any text to any
  address), a failed thank-you never fails the lead (it is logged), a
  phone-only lead gets nothing (no SMS: it is not free), and the page adds "A
  thank-you is on its way" only when the response says `thanked`. Unlike the
  three variables above it is read at request time, by `/api/contact` alone.
- Targets: **WCAG 2.2 AA** and Lighthouse 90+/95+/95+/95+. These are design
  constraints, not afterthoughts — they're why there's no motion library, no
  icon font, and why sections render on the server by default.

## The design system ("The Pass, outdoors")

Two axes, and they must stay independent. Read the theme block in
`src/app/globals.css` before touching colour.

- **Theme** (`day` | `night`) is the visitor's choice, stamped on `<html>` as
  `data-theme` by an inline script before first paint.
- **Tone** (`base` | `deep` | `contrast`) is the author's choice per
  `<Section>`. It repoints the semantic aliases; it does not paint anything
  itself.

Rules that keep that working:

- **Components style against the semantic aliases only** — `text-fg`,
  `text-fg-muted`, `border-rule`, `bg-surface`, `text-accent`, `bg-ground`.
  Never a raw `--color-*` token, never a literal hex. A raw token freezes a
  component into one theme and one tone, which is exactly the bug the alias
  layer exists to prevent.
- **Moss-deep is the primary control, red is the single mark, the flag colours
  live only in the flag.** Which alias carries what: `--accent` for links,
  measured values and annotation; `--control` for the one primary control per
  screen; `--mark` for the single mark. Colour is never decoration.
- **The margin rail carries facts already true in the content layer** —
  counts, dates, sources, computed from the data. It never restates the prose
  beside it, and it never holds a fact that exists nowhere else.
- Changing any palette token means re-running `pnpm contrast`, which
  regenerates `docs/contrast.md` and **fails if any pairing drops below
  4.5:1**. Quiet sections are transparent and sit on the sky (`--sky`, built
  from `--color-morning-*` by day and `--color-dusk-high` → `--color-dusk-deep`
  by night), so text is checked against the sky's top and bottom stops as
  well as the flat grounds; by day the top stop, `--color-morning-high`, is
  the sky's darkest.

### The globe (removed)

The globe and its WebGL engine were removed in Round 21: the globe was
redundant, and it was the heaviest code on the page (the crossing moves to the
hero's clothesline in Round 21's hero phase). It is in git history. There is still no 3D library; do not add one.

### The scenery

The hero's, the Journey's, Contact's and the Diary's drawings are generated SVG files under `public/scenery/`, written
by `scripts/draw-scenery.mjs` (`pnpm draw:scenery`), and
`tests/lib/scenery.test.ts` fails until the committed files match a fresh
draw — so change a drawing in the script, never by hand. One-colour drawings
are masks painted by an alias (`--twine`, `--scene-water`, `--scene-buffalo`,
`--scene-bark`, `--scene-moss`, `text-accent`); the theme-dependent pieces
(the sky, the phin & cơm tấm/lẩu & bia, bánh mì/trà đá and cà phê sữa đá/chè
vignettes, Moon in her võng, the Hội An lantern, lit at night) take their file
from `--art-sky` / `--art-vignette` / `--art-offduty` /
`--art-journey-vignette` / `--art-record-vignette` / `--art-lantern`, so the
theme swaps them in CSS with no script. The hero's field is a paddy (round
24): flooded plots, dykes curving away, transplanted clumps in perspective rows
on their reflections, a hamlet's trees on the far edge and ripe ears hanging on
the near bank. It is two masks, `paddy` (the rice and its banks, `text-accent`)
over `paddy-water` (`--scene-water`), a wide board from 1024 and
`paddy-phone` / `paddy-phone-water` below, each at one unit a pixel in a box whose ends fade into the sky (`.paddy` in globals.css); under 375 the
phone's paddy scales with the buffalo. The bamboo is tiles, so a pole can be
any height and still stand in the ground (round 25): `bamboo-top` / `-top-b`,
`bamboo-stem` (repeats), `bamboo-sprig` / `-sprig-b` and `bamboo-tuft` at its
foot; `bank-grass` runs along the section's foot from 1024. **A support never
floats or ends in mid-air**: a line is strung between two things that stand in
the ground (Thien, 2026-11-05). The buffalo is two
masks painted by `--scene-buffalo`: she ploughs by day (`buffalo-plow`, over
the water and under the rice, with `paddy-wake`, the mud she turns, in her own
box half a box on) and sleeps at night (`buffalo-sleep`, in front of it all),
shown with `.day-only` / `.night-only`. She stands in a strip the drawing
leaves bare (`PADDY.*.clear` in the script, tested), so moving her in
`Scenery.tsx` means moving the strip too. The chapter tags' drawings are masks too: rice, a Venus
flytrap (Taylors grows it wild), an open book (USC); the receipt has none (round 30). The Diary's tree slice and its charts are
not files: the slice's rings are computed from content (`src/lib/record.ts`) and a
page's before/after bars and tally marks from the entry's `diary.figure`, both
drawn inline. Its stamps (`stamp-bank`, `-card`, `-code`, `-cart`: a bank's
columns, a card with a key, code brackets round a gear, a cart) and three page
figures (`diary-selftaught`, `diary-cap`, `diary-podium`) are ink masks like the rest,
and so are the book's materials (round 24): `diary-grain` (the paper's fibre and
speckle, an SVG turbulence with stitched edges), `diary-cloth` (the boards'
weave) and `diary-ribbon` (its tail out of the foot). The Journey's oak is three masks (`oak`, `oak-leaves`, `oak-moss`);
below 1280 it continues as `oak-trunk` (with `-leaves` and `-moss`), `oak-roots`
and a stretched `oak-bough` (with `-leaves`) per tag, and from 640 to 1279 its
crown is `oak-crown` (with `-leaves` and `-moss`), drawn so the title sits
beside it. `oak-leaves` and `oak-crown-leaves` are the two files over 40 KB raw (each capped by its gzip size). Nothing is drawn at runtime and there is no drawing
library; the two figures, mini-Thien and Bé Nhi, are fixed inline SVG in
`src/components/companion/` because their poses and faces are state. `data-moon-off-duty` (Moon lying in her võng, hung between two bamboo stakes,
in `Scenery.tsx`) is a stable hook for Phase 7; keep it, once. The drawing
inside it carries `data-moon-art`, which is what the cats visit and sit beside
(it is an art span, not an inline `<svg>`).

### The header and the cats' layer (round 23)

The header is not a bar. `SiteHeader` is transparent, borderless and
`pointer-events-none`; three bits of paper sit on the sky: the TL tag, a torn
strip held by washi tape (the nav, no numbers, and the theme switch — a drawn
sun by day, crescent by night, no box) and a postage stamp for "Let's talk"
(paper and ink, never `--control` or `--mark`; hidden under 640px). Below 1024
the strip holds a "Menu" tag (punched hole) and the sun/moon, and the menu is a
notebook page that ends with Résumé and, under 640 where the stamp is hidden,
"Let's talk" (round 25). The TL tag and the stamp link to `/#about` and
`/#contact`, so they work on `/resume`. The current section gets an ink swash drawn on by its link's
`aria-current`. The drawings (`nav-torn`, `nav-swash`, `nav-sun`, `nav-moon`)
are in `draw-scenery.mjs` like the rest. **The strip's wrapper must carry no
transform or filter** — the phone menu's panel is `position: fixed` inside it —
so tilt, shadow and torn edge live on its aria-hidden layers. `--header-h` is
still 3.5rem.

The cats are above everything: the companion layer is `z-55`, over the header
(`z-50`). Only the skip link (60), native `<dialog>`s (top layer) and the open
phone menu are above it (`SiteNav` stamps `data-menu-open` on `<html>`, which
drops the layer to 40). A cat walking over a link or button is drawn on top and
marked `data-cat-under`, which gives it `pointer-events: none` so the press
reaches the control (round 21 cut the cat out behind the control instead — that
was the "hidden by UI"). Cats still keep out of the header's band when they
settle.

## Changing what the site says

The page is five sections, in this order (six since round 37: the
certificates album, `#certificates`, sits between Work and the Journey; it is
not a nav stop, see below): About (`#about` — the hero: my name line
(round 32: my name, title and `profile.specialty` over the h1; from 1024 it takes
the row the hint had, and the hint ("This line runs…") moves up into the sky over
the line it describes, so nothing under it moves and the first-screen e2e still
hold), my headline and two actions ("See what I've built" lands on `#work`) under a
clothesline of four chapters that turn over to my line about each, each
hung as the thing it was (round 28: a rice seed packet, a boarding-pass stub, a
library card, a receipt; two clothespinned to the line, two on strings; the
`clothespin` mask is in `draw-scenery.mjs`, the papers are
`[data-chapter-paper]` in globals.css). Every front reads the same way (round
30): the year first and top-left in one mono, the place, a few words
(`hero.chapterFronts`), the drawing. The receipt is "2025 – now", what I am
doing now: `now` as till lines (round 37: each name with its status as a till
code, `tillCode` in `src/lib/now.ts`, the word read aloud; DoorDash first, a
size up and ruled off, its code boxed; a long name's code drops under it, so
dotted rules part the lines), `#now` on its `li`, and on its back
one link down to Work's tickets (`#work-now`, round 36) in place of "Read this
part", because a front is a button. It is as wide as the others; where it is
narrow an item breaks under its name. Its title is read aloud only. **The
receipt must be no taller than its neighbours**: the hero is as tall as its
content, so a taller line pushes the actions off a 1024×768 or 1366×768 screen
and Moon, off duty, below the band the cats can walk in at 1440×900 (both are
e2e tests)), my
field tag with the LinkedIn QR at the line's end (below 1024 the line is
strung between two supports that stand in the paddy at the page's edges and
crosses between them: three passes between two bamboo poles on a phone, two
between a bamboo and a pine on a tablet, the tags on strings of different
lengths, my field tag on the last pass; round 25. One set of tags serves every
width, and the strings come from the line's own curve, `src/sections/Hero/line.ts`,
not from numbers fitted per width), the morning/evening scenery
drawn by `pnpm draw:scenery` behind; no rail, no height floor: it
is as tall as its content), the Journey (`#tree`: a live oak whose limb
carries the highlight tags, the DoorDash one a ticket with a 2026 stub,
Bé Nhi (my girlfriend) on a rope swing, and "Watch it grow", which grows the
oak itself; below 1280 it is one tree: the crown's trunk runs on past the tags
and her swing to its roots, each on a bough of its own; from 640 the boughs
leave the trunk in pairs and the title sits beside the crown. From 1280 the
board is laid out in board units, 1/1440 of its own width, so it fits its
window and grows to 1680; "Watch it grow" sits under my line at every width;
round 25), the Diary (`#record`, the Record until
round 23; `#diary` lands beside it: a book whose pages turn (round 24). With
JavaScript off, and under reduced motion, the pages are a horizontal
scroll-snap track, one to a view below 768 and a spread of two from
there (round 38, Thien's board; 1024 in round 25, 1280 before; the spread's
own query, `BAND.spread`, 48rem, is not a layout band);
`DiaryBook.tsx` is the one client island and adds the index tabs, the
dog-eared corners, ← and → and "p. 3 of 14", and where motion is welcome binds
the same pages into leaves (`data-mode="leaf"`): on a spread the right page
turns over the spine in 3D, its back the next left page, with a shadow sweeping
the page under it and light across its curl. **Where one page shows (below
768) it curls from its corner instead** (2026-11-02, my call, like Apple
Books: a hinge turn squashed the page beside the next one, so mid-turn the
phone looked like a two-page spread). The curl is 2D and stays inside the page
box (`curl`): the corner, at the foot of what is on screen or at the hand's
height, is pulled across, the fold is the perpendicular bisector of where it
was and where it is, diagonal through the turn and straight only as it leaves
through the spine; the page lies flat on the spine side (a `clip-path`), its
blank back (a sheet, `data-flap`, the page's paper and grain, no text) is
reflected over the fold and clipped to the page, light runs along the curl and
shadow toward the flap's edge, and the next page shows only in the wedge under
it; a back turn uncurls the page before over this one. A corner drags, a
finger or a trackpad swipes (the curl's corner follows the hand), past halfway
it turns and short of it falls back; a far jump (a contents line, a ring, a
tab, Home, End) riffles a few leaves, on one page as quick curls one after
another. Pages not on show are `hidden="until-found"`, never
`inert` (Chrome's find skips inert text, so `beforematch` would never fire);
only the pages under a turn in the air are inert. A hash on load, `hashchange`
and `beforematch` open the book at the page. The numbers (angles, shadows,
drag, riffle, perspective, room and the curl) are `src/lib/diary-turn.ts`. **The leaves'
`.diary-track` stays a scroll container** (`overflow: hidden`): a box that
stops being one at hydration is a layout shift of the whole book, even far off
screen (the first leaves scored CLS 1.0). It is padded with the room a turning
leaf needs (`turnRoom`, as `--room`) and pulled back by as much negative
margin, so the pages do not move and no leaf is clipped; `.diary-book` is a
`flow-root` so that margin cannot collapse through it, the padded track takes
no pointer events (the pages on show do), its scroll offsets are held at 0, and
`measure()` leaves the padding out of `--page-h`. `record.spec.ts` fails above
0.01 load CLS at 1440, 1024 and 390. **The book holds one height** (round 38,
Thien: "the books is changing size when I paginating"; it reverses round 25's
"a page is as tall as what is on it", which jumped 464 → 1205px a turn at
1000px): every page, one or two to a view, is `--page-h`, the tallest page's
height at that width, so a turn never resizes the book or moves the window,
and a short page keeps blank paper at its foot. Page 1 and the contents are laid out to fit it (round 42: the desk's
drink sits beside page 1's fifth note; from 1440 the book is never under 46rem,
so the fonts landing move nothing). Page 1 picks its arrangement from its own width: from 432px
of page the caption over the slice in a column, four notes two to a row beside
it and the fifth under it; narrower, the slice small beside its caption and
the notes two to a row under; no strings (round 33's needed the room). The
contents runs in two columns from 24rem of text box, each line the role (the
place read aloud only); on a page narrower than 28rem (a phone, the spread at
768) it runs on to a second page, "Contents, continued" (`contents-more`, a slot the book shows only then, under reduced motion too since round 42, so
the page count there is one more and a fragment still opens at its page; with
JavaScript off the contents is one page; the book settling shorter as it does
keeps a reader already below it in place, `keepBelow`). The tabs' counts drop out before the row wraps. A leaf in perspective looks taller the further
it is from the eye's line, and these pages are tall, so while a spread's leaf
turns the track's own `perspective` and `perspective-origin` follow the reader
(`camera`): the eye stands on the book's top or foot when only that edge is on
screen, and far enough back that no edge on screen grows past the boards' lip
(12px), so the room top and foot is only that lip (one page's curl needs no
eye and no room past the lip); `record.spec.ts` fails a leaf more than 16px
past the cover with the window at the book's top, middle or foot, or in a
riffle, and at 390 fails a turn whose page is narrower than the book, turns in
3D, has no flap, or folds straight down the page mid-turn. The object: cloth boards in
`--bark-outer`, leaves stacked either side that move as you read, the paper
curving into the gutter, paper grain, running heads (the chapter's years) and
folios in the outer corners, a ribbon in `--twine` (not `--mark`: at 390
Contact's red stamp shares its screen). Print lays every page out in flow.
Page 1 is "Pressed, waiting to dry.", the lead, a tree slice whose
rings link to their chapter and the five `featured` entries taped around it;
page 2 the contents, each entry a link to its page with dotted leaders and its
number (two columns, or two pages where the page is narrow); then each chapter's pages, newest first, 2018 – 2020 last as one
chapter; then the certificates as stamps (ending in a link up to the album,
`#certificates`) that open the real certificate in a
native `<dialog>`. An entry with `diary.bullets` has a page of its own (its
kind and dates, a sentence or two, the oak's highlight in `--accent`, two to
four bullets, a small chart drawn from `diary.figure`, a fun fact on a sticky
note); the ones with little to say share a page, three at most. The tabs
(All / Work / Study / Milestones) re-bind the book to one kind and recount the
pages. The case studies are not in the Diary: the featured ones are Work, below),
Work (`#work`, round 32, right after About; since round 36 it opens with "On the
pass now.", `NowPass.tsx`: one kitchen order ticket per `now.items` entry under
a steel rail, number, since when, name, role or stack, one sentence on what it is
(`about`, 16 words at most, round 46; the chat keeps the short `line`), a status
stamp and one link, no figures; DoorDash leads, the full row on a phone and two
columns from 640, and under 20rem of rail one ticket a row; "What I built."
heads the case studies under it. Thien, on text cards first drawn for
it, "I want to show case instead of bunch of text… Nobody is read it". Each
`featured` project with a `showcase` is one sheet of computation paper (`bg-surface`,
a binder clip, the pad's title block from its oak tag): its title and its one number first (round 42), then a drawing computed from its
own numbers (`src/sections/Work/Exhibit.tsx`: four strategies into a verdict, a
race to scale, rings walked breadth-first, paper into versions, and the Diary's
own bars and marks via `DiaryFigure`), one number in `--accent`, one line; the
title is the one link, stretched over the sheet, to `/work/<id>`. A drawing plays
when its sheet is seen (InkReveal's `[data-inked]`; drawn still under reduced
motion or with JS off). `/work/<id>` is the same story at length: the lead
drawing, the rest of its figures and numbers, its `workflow` as a before and an
after (two numbered lists, no boxes or arrows: round 44), three of my calls as taped notes, and every word of the write-up closed
under "The long version". Every figure a showcase shows is in its project's own
metrics or proof or its entry's impact (`tests/lib/showcase.test.ts`).
Round 34 adds a fifth, full-width sheet about this page (`ThisPage.tsx`): the
repo as a tree slice (one ring a week, spaced by its commits), the checks
(tests, the nine widths, Lighthouse, layout shift, JS at load) and the commit
count. Every number is `src/content/colophon.json`, written by `pnpm colophon`
from git and the last unit, `pnpm test:e2e` (`.e2e/last.json`), `pnpm perf` of
`/` (`.perf/last.json`) and `--lighthouse` runs. It is committed because Vercel's clone is shallow,
and `tests/lib/colophon.test.ts` fails once HEAD is 40 commits past it. On an
agents case page the lead drawing runs (`RunIt.tsx`, the page's one client island):
`workflow.after` step by step, at rest on the last step. From 768 any other
case page's first sheet is its words beside its drawing (round 43). **It shows nothing
the page does not already publish** (Thien, 2026-12-03: "We don't want to
expose to much internal work"): no per-lane findings, no trace, no timings. Server
only, plain `<a>`s. No section ids on a `/work` page) and Contact
(`#contact`, round 21's postcard: my business card beside a postcard whose
address side is the lead form, always visible, and the chat at `#ask`. From
1280 it is one desk (round 28): the card clipped over the postcard's corner and
the chat a notepad sheet down the right side, the bánh tét at the postcard's
foot and, on the ground under it, the sea at Kiên Giang (round 42: `sea-day` /
`sea-night`, a fishing boat with painted eyes, its lamps lit at night; the
caption's `xl:pb-[265px]` keeps the drawing's room. The hero's paddy was tried
there and turned down: every scene appears once on the site);
below 1280 the chat is a strip under everything. The chat's sheet lays itself
out by its own width (`@container/ask`). Where the postcard stacks, the address
side comes first and the picture is a band under the form. By day the lanterns
are unlit paper, so the screen's reds are the flag stamp and my seal).
Certificates (`#certificates`, round 37, Thien: "This is achievement, nothing
to hide!"): `src/sections/Certificates/Certificates.tsx` ("The real ones.", v3 after a
white box of stamps was "dog shit"): on the sky, no box; each real scan is a
print taped up at its own shape, newest first, an award's place an inked tag
("2nd Place"), opening the scan in `ImageDialog`; the prints are
next/image's resized files in a plain `<img>` (no next/image client code);
one with no scan is a rosette (its own ink drawing, `ribbon`: a mortarboard,
a compass, a radio tower) and words under the prints, never an empty
frame. An achievement's scan is the `award` of the entry `a-<entry id>`
names. From 1024 a taped Certificates slip sits beside the
Résumé slip (the phone menu has it too); the Diary's stamps page links up to
it. The separate `/certificates` page drawn first was never shipped.

`navItems` in `src/content/portfolio.ts` is the same five items in the same
order (the album is not one of them); the nav doubles as the page's table of contents (and the cats' guided
tour visits the same five). The header's strip carries them, and from 1024 a
taped Résumé slip (the phone menu's own) sits between the strip and the stamp,
outside the Primary nav (round 32); on a phone a stop is 56px so five fit with
the slips at 320×568.

The retired ids — `#journey`, `#skills`, `#workshop`, `#worlds`, every
`journey-entry-<id>` and every `work-<projectId>` — are all still in the
server-rendered HTML and land with JavaScript off (`e2e/legacy-anchors.spec.ts`):
`#journey`, `#skills` and `#workshop` on the Journey; `#work` is the Work section
itself again (round 32) and a featured project's `work-<projectId>` is its sheet
there; `#diary`, `#record-<year>`, every `journey-entry-<id>` and the
`work-<projectId>` of every project Work does not show on the Diary's pages (a
real, zero-height element at the top of its page; see `Anchor` in `EntryPage.tsx`);
`#worlds` on About via `src/sections/Hero/anchors.ts`. Nothing on the page links
to most of them; they exist for inbound links the site does not control, so
"unreferenced" is not a reason to delete one.

There is no résumé section on the page, and no HTML résumé any more (round 23).
The business card's Résumé chip is a link to `profile.resumePdf`; from 640px
with JavaScript it opens the PDF in a native `<dialog>` (`ResumeLink.tsx`, the
iframe's `src` set only on first open), below that the PDF itself. `/resume`
is the same PDF full page (back to the site, Download) so inbound links still
land; under 640 it shows page one as a picture with Open and Download instead
of a frame a phone cannot scroll (`pnpm resume:preview` regenerates the
picture; a test fails when the PDF changes without it). Do not reintroduce the résumé as a section or an HTML page.

Copy rules (first person, surface vs depth, headlines, no em dashes or slogans) live in
[docs/voice.md](docs/voice.md).

Everything factual lives in `src/content/portfolio.ts`; components read from
it and never restate a fact. One career entry feeds the Journey, the Diary, the
résumé and the chat at once. Practical recipes — adding a
metric, adding a role, attaching a case study — are in
[docs/editing.md](docs/editing.md).

Round 18 deleted the AI Workflow Lab's content outright:
`src/content/ai-experiments.ts` no longer exists, and neither do
`workflowStages`, `experiments`, `learningLog`, `scrapingPlaybook`, the four
Lab strings, the `experimentsIndexable` adapter, the Workshop section and the
invented `problemSolvingLoop` / `principles` / `philosophyIntro`. Nothing is
"retained pending a home". If a later plan wants any of it back, it comes from
git history and a decision by Thien, not from this file.

One rule from that history is still true and worth keeping: **never index
agent-stage failure-mode strings** (the old `workflowStages[].watchFor`). Round
16 indexed them and shipped a precision hole — three of them were the corpus's
only carriers of the word "file", so "how do I file my taxes" retrieved them.
The fix was to take the strings off the indexed surface, which the retrieval
eval priced at zero, where gating the engine harder instead cost ten points of
recall@3. The strings are gone now, so no test fences them; the lesson is that
text whose vocabulary is generic costs precision everywhere and earns recall
nowhere the eval can see.

### The Journey's tree

There is one tree: the oak. Round 22 retired the drawn tree (`DrawnTree`, the
scroll box it grew in, `TreeBox`, and the origin-story player, `OriginStory`):
it was a second tree under the oak, in a scroll box of its own, and it repeated
the Diary's pages. They are in git history; do not bring a second tree back.

- **Watch it grow grows the oak.** `GrowOak.tsx` stamps `data-growing` on
  `#tree`: the oak opens out from its trunk's foot, each tag drops on its
  `data-year`, the lantern comes last (globals.css, "Watch it grow"), and a
  caption under the button reads each beat of `growBeats()`
  (`src/lib/origin-story.ts`: the flight, a season per year, the shoot), each
  1.6s long. The cats narrate it through the same `origin-story` /
  `origin-story-beat` events they always have (round 23 adds `weather` to the
  beat's detail). It never starts under reduced motion or with JS off: the
  grown oak is the end state.
- **The show has weather (round 23).** Every `GrowBeat` carries a `weather`
  computed by `weatherFor` from the season, never typed per year: `plane` for the
  flight, `rain` (schooling), `sun` (plain work), `snow` (an empty year), `flood`
  (rain with a milestone), `thunderstorm` (any other storm year), `hurricane`
  (the one year with the most milestones; the earlier wins a tie) and a `ufo`
  for the shoot. `GrowOak` stamps `data-weather` (and `--beat-ms`) on `#tree`;
  `Weather.tsx` holds every piece, `aria-hidden`, and globals.css ("Watch it
  grow, with weather") shows and animates them in CSS alone. Plane, saucer,
  clouds, leaves, bolt, rain and snow are masks in `draw-scenery.mjs`; light is
  `--surface`, silhouettes `--fg`, water `--scene-water`; never `--mark` or the
  flag's gold. In the real content every working year also has a milestone, so
  the thunderstorm opens in sun. A lịch bloc beside the button tears off a page
  per year. `finish()` removes every weather attribute, whether the show ran out
  or was skipped.
- **The Diary's pages own the fragments.** An entry with a page of its own is
  `journey-entry-<id>` itself (`src/sections/Record/EntryPage.tsx`); one on a
  shared page is a block on it. A tag whose figure is a shown case study opens
  that case study's page, `/work/<id>` (round 32); the others link to their
  entry's page here. A fragment is a scroll in the book's own track, which the browser does
  with JavaScript off (the left page's targets carry a `scroll-margin` over to the
  right page, or a two-page window would tie between two snap points: see
  `--turn` in globals.css). With the leaves (round 24) the book opens at the
  fragment's page: a link in the book turns or riffles there while the window
  glides to it, a link from outside (a tag, the chat) opens it at once, and a
  typed or revealed fragment (`hashchange`, `beforematch`) lands like any
  other. The chat cites `#record` for entries and the degree, and "More on
  this in Diary".
- **Bé Nhi swings from the oak (round 22, her own request: "dumb dumb cute
  cute easy mood changing").** `NhiSwing.tsx` hangs her from the left limb
  between the lantern and the trunk (from 640 to 1279 on the last right-hand bough, beside the
  fifth tag; on a phone from a bough under the last tag); a press gives her a new mood and a push, and she also changes on her
  own when she comes back into view, at nightfall and dawn, and while the oak
  grows. Her name, lines and captions are `journey.swing` in the content file;
  her drawing is `src/components/companion/MiniNhi.tsx`, inline line work like
  mini-Thien's (its faces are state, so it is not a `public/scenery/` file),
  drawn from her photos' traits, never from the photos. The same drawing walks
  a step behind mini-Thien in the cats' scenes, a new face each beat. She
  loves Miffy, so she carries a bunny plush in a little dress; it is a bunny
  of her own, never Miffy (no X mouth, no name): Miffy's design belongs to
  its owners, who enforce it.
- **Her act is "Hả?" (round 24, Thien: "Be Nhi character must have an act,
  Hả? and surprise like what you say? the head is slightly turn!").** Her
  `huh` mood is the double take, "what did you say?", captioned "surprised".
  In `MiniNhi.tsx` her head (hair, face, star hairclip, features) is a group tilted 13°
  about her neck, the features slid 1.3 units left to turn her three-quarters
  (the far lens and eye narrower), brows up, eyes wide with shines, a small
  open "o", her right mitten cupped at her ear in place of the rope or the
  wave, two startle strokes by her crown and the "?". The tilt is an inline
  style, so it is the pose under reduced motion; `globals.css` ("Round 24,
  builder C: Bé Nhi's Hả?") only animates the head's 320ms snap and its
  overshoot, in her drawing, so the cats' scenes get it too. On the swing
  `NhiSwing.tsx` adds the beat: the swing checks short (a running sway is
  cut off, it recoils and settles), the bubble pops, and `beat` re-keys the
  head so a second startle replays the snap. She startles for real
  reasons: a press that wakes her from sleepy (always), the theme turning
  (then she settles into sleepy or a grin), and the thunderclap in "Watch it
  grow" (a beat whose weather is a thunderstorm or a hurricane, at `CLAP_AT`
  of the beat, when `wx-bolt` strikes, only for the first beat of a run of
  the same weather). Other moods and triggers are unchanged. The head
  must stay one group tilted by one style: split it and the hair, the face
  and the star clip come apart. (Her bow became a star hairclip, Thien,
  2026-11-07.)
- **The oak's tags are manila (round 27, Thien's option A).** Pale manila to
  kraft per tag (`--color-manila`, `--color-kraft`, and their own inks,
  `--color-kraft-muted` and `--color-kraft-moss`, in `[data-manila]`: the
  paper is light in both themes, docs/contrast.md "manila"), a brass eyelet
  where each string ties on, softer shoulders. One string or two ("mixed 1
  strings and 2 strings"): `journeySpots()` gives each tag its width and
  eyelets, and each string's drop is from the limb above its own eyelet. The
  year is a small date stamp (`[data-date]`) whose place varies, and nothing
  repeats exactly (`TAG_LOOKS`: paper, stamp, figure size), authored, never
  random. Labels are a few words, never sentences (Thien: "extremely brief");
  the full story is the entry's Diary page and the chat.
- **The oak holds skills, not figures (round 35, Thien: "I don't like dups
  info like that"; v2 boards in `design/round-35-skills/`).** "The skills, as
  they grew.": six tags, Next first, from `journey.skills` and resolved by
  `buildSkills()` (`src/lib/skills.ts`): a skill's year is the earliest entry
  it names (Next's is `now.asOf`), its three tools are named by those entries
  or `skillCategories`, and its places (three at most) are links to the shown
  case study, else the Diary page, a receipt item's live site or
  `#work-this-page` (`tests/lib/skills.test.ts`). No tag carries a number: the
  numbers live once, on Work. Each skill has its own paper (`[data-kind]`:
  field tag, graph ruling, luggage label, specimen card, notebook page, an
  unfinished torn tag), manila and kraft only, and a small ink drawing
  (`skill-<id>`). Kept quiet (Thien: "don't make it overwhelm"): the date
  stamp is the one boxed mark; the places are plain underlined lines. From
  1280 Next hangs highest, above the frame, from `oak-reach`, the climb out of
  the crown that also draws a twig for each one-string tag (the frame's top,
  `--by`, leaves it room); "TL · 2018" is carved in the trunk (`oak-carving`).
  Below 1280 the trunk runs down the middle and the tags hang either side,
  staggered (each spans two grid rows, the right column a row down), with Bé
  Nhi under the last left-hand tag. The year rail under "Watch it grow"
  (`GrowOak.tsx`, `railStops()`) is a slider over the planting year and every
  year a skill took root: holding a year stamps `data-scrub` and hides the
  tags not yet grown; the last stop gives the oak back. Hidden, like the
  button, under reduced motion and with JS off. The highlights still feed the
  Diary and the share card.
- **What I am doing now is not on the oak any more (round 30).** Round 26's
  shoot and round 27's nursery crate are gone (git history); `now` in the
  content file (update `asOf` when it changes) is the hero's receipt, and the
  chat indexes each item citing About. The field tag's "4 seedlings" link went
  with the crate; its Status is "Still growing". "Watch it grow" ends on the
  grown oak. The highlights' CSS and tests are scoped to
  `[data-hanging-tags] > ul > li`.
- **`src/lib/knowledge-tree.ts` outlived the drawing.** Its authored-edge rules
  (`buildCareerTree`, `buildDrawnTree`, `DEMOTED_ENTRY_IDS`, `concurrentWith`)
  are still tested but no longer rendered; `careerYearSpan`,
  `stillGrowingCaption` and `totalTechnologies` still feed the show and the
  cats. If a drawing of entries ever returns, its edges are authored, never
  inferred by matching skill names against technology strings (the two
  vocabularies overlap 17 of 38 ways), and nothing is drawn below the ground
  line.

### The Ask (round 24)

The chat at `#ask` is paper exchanged on my notepad, not chat UI. Your question
is a ticket stub in the compose side's tint (`No. 01`, the turn's place, hidden
from assistive tech); a static answer's passages are clippings taped in under
"I said", each with its source inked on ("FROM …") and "More on this in …" as
a tab off its edge (a 44px target); a live model's answer is typed on a sheet
of its own, because it is composed, never clipped; a decline stays a plain
line. Measured values (`17 hours → 3 minutes`, `3M+`) are found by
`figureRuns` in `src/sections/Contact/answer-figures.ts`, never marked up in
the content, and set in `--accent` mono; dates, ordinals and number words stay
prose. Thinking is three ink dots, a still "writing…" under reduced motion.
Prose / Code are `Tabs`' `index` variant. Paper lands without fading (it
moves, or the typed sheet is unclipped line by line), so text is never
half-transparent when axe audits it, and it does not move at all under
reduced motion. Every colour is an alias and every text pairing is
one `docs/contrast.md` already measures. **The notepad is short until there is something in it** (round 25, my call:
it reverses round 24's one fixed height). Idle it is as tall as its promise;
the first question opens it to its window (`min(26rem, 60svh)` on a phone,
23rem from 1024; 200ms, instant under reduced motion) and it stays that
height. `--ask-room` is gone: the server renders the idle notepad
(`AskPlaceholder.tsx`, from the same pieces the chat uses, `ask-sheet.tsx`) and
`AskLoader` shows it until the chunk lands, so nothing shifts. A question
already asked leaves the suggestions; `role="log"`, the conversation list,
the thread cache, the focus rules and the dynamic import are unchanged. Idle, the window holds the promise without
scrolling down to 320 (it is no tab stop until there is a turn).

**The cats run its errands (round 39, `Errand.tsx`).** Once something is asked
Moon and Mi sit on the pad's top edge (`#ask-ledge`, outside the sheet so they
keep the sky's ink), Mi with a paper, or without one when nothing was found, and
"I said" is followed by what the search did ("read 144 notes, kept 3", counted).
One clipping whose case study has a sheet in Work (`Document.sheetId`,
`errandOf`: the one quoting the sheet's own number, else the first) carries
"Moon, take me there": the page glides there in 2.2s while she walks along the
errand slip, she sits on the sheet, and the number is ringed in pen
(`pen-ring`) **only when the clipping says that number**; otherwise the slip
says "Here's the work it's about." The page never moves unasked; Stop, Escape
or the visitor's scroll ends it; reduced motion jumps. While they are drawn here
the roaming pair is hidden (`data-pad-cats`, `data-errand` on `<html>`): never a
second Moon. Cats sent to bed run no errands. No model is involved.

**A job post can be brought to it (round 47, `JobPost.tsx`, `src/lib/job-post.ts`).**
"Got a job post? Bring it here." (in `AskPlaceholder` too, or the chat landing
moves the page) swaps the question line for a box; the post becomes a turn,
taped in whole with what my content backs ringed in pen, once each, and my note
on the chosen ring under the window, or beside it where the sheet is two columns.
It is never searched: sentence search gave wrong or weak evidence on 19 of 53
real requirement lines. A word is ringed only when an entry's, a project's or a
`now` item's own tools name it, or it is one of `phraseRules()`; the words in
`TOO_PLAIN` and a skill with no job beside it (AWS, MCP, REST, Git) get no ring.
It gives no score and judges no years. It is read in the browser in both chat
modes and never sent or stored, so "It stays in your browser" must stay true.
The notes share one place as tall as the tallest, so Next never moves the page,
and the post is taped straight (a long sheet tilted drifts past the window).

### `src/lib/` never imports from `src/sections/`

Through round 17 `src/lib/worlds.ts` imported an anchor helper from a section's
own folder, and deleting that section broke the library at compile time. Round
18 moved what the library needed into `lib/` (round 20 then deleted it with the
acts), and nothing under `src/lib/` imports from `src/sections/` now. Keep it
that way: when a library function needs something a section owns, the thing
moves into `lib/`. No lint rule or test fences this boundary, so grep for
`@/sections` under `src/lib/` before adding an import.

## Search, sharing and what a stranger's browser gets

`src/lib/seo.ts` holds the shared metadata: the snippet is `profile.positioning`
(short enough to show whole), every page a person lands on (`/`, `/resume`)
shares with the root's `opengraph-image`, and a page that sets its own
`openGraph` spreads `OPEN_GRAPH_BASE` and names `SHARE_IMAGE` (a page's
`openGraph` replaces the layout's whole). The card (round 31) hangs the oak's first ticket beside the h1 in the morning sky; it and the two icons are drawn by `next/og` from static TTFs in `assets/fonts/` and `public/scenery` drawings recoloured by `src/lib/share-image.ts` (Satori has no masks and no aliases, so their colours are literals named for their tokens), and `SHARE_IMAGE.alt` says what the card shows. Production is indexed; a Vercel
preview says noindex, its robots.txt disallows everything and its sitemap is
empty (`INDEXABLE`). The sitemap lists `/`, `/resume` and each `/work/<id>`
(round 32; a work page's description is its `tagline`, ≤ 160, and any other id is
the noindex 404 via `dynamicParams = false`); robots keeps out of
`/api/`. A missing page is `src/app/not-found.tsx`, in my voice, noindex and
with no canonical (a blank field tag, No. 404, taped up: round 43). `next.config.ts` sends no `X-Powered-By` and a few headers
(frame-ancestors self, nosniff, referrer policy, permissions policy); there is
deliberately no script CSP (the theme script is inline). `e2e/seo.spec.ts`
holds all of it. Nothing secret reaches the page: the server-only variables are
read in Server Components and route handlers alone, and only booleans cross.

## Design before code

Standing rules (round 25, Thien's). The workflow and the workspace are in
[design/README.md](design/README.md); the responsive system (four bands, three
breakpoints in rem, type roles, spacing, shape, layers) is
[design/system/README.md](design/system/README.md).

1. **Design before code.** A significant UI feature or redesign starts with
   desktop and phone boards in `design/round-NN-…/vN/boards/`, and Thien
   approves them before anything under `src/` changes.
2. **Mobile is not a smaller desktop.** Each band gets its own composition.
3. **One system.** Reuse the type roles, the spacing steps, the aliases and
   the existing components; an object sizes to its own box (a container
   query), not to the window.
4. **Visual validation is mandatory.** UI work is not done until
   `pnpm shots` has been run and the screenshots looked at, at the nine widths
   and in both themes.
5. **No premature implementation.** Layout and interaction are settled on the
   boards.
6. **No unnecessary rewrites.** Small, reusable, incremental.
7. **Keep the boards current.** If the build differs, the board is copied to
   `vN+1` and redrawn; a changed rule changes `design/system/README.md`.
8. **Think about the whole page,** not the one component.

## Before calling anything done

Run `pnpm verify` (typecheck → lint → contrast → test → build). For UI changes,
also run `pnpm dev` and check the change in a real browser **in both themes**,
then run `pnpm test:e2e` (Playwright + axe-core) — it audits both themes and
all three tones, and checks keyboard nav, focus restoration, reduced motion,
horizontal overflow at 320–1440px (seven Chromium projects: 320, 375, 390, 768,
1024, 1280, 1440) and, in `clipping.spec.ts`, that no visible text is cut off at
the nine widths from 320 to 1920. Since round 32 it also runs WebKit (390,
1440), locally (there is no CI): every test that is not gated runs there too,
and a test that sets its own viewports runs once per engine or once overall
(`e2e/once.ts`). Where WebKit's engine really differs, a test is `test.fixme`
for WebKit with what differs: Tab skips links (and buttons) without Option+Tab,
a click does not focus a button, a reload goes back to the URL's fragment, a
wheel step snaps to the next page. The fragment landings it found were the
site's: Safari has no scroll anchoring and clamps the window's scroll when the
document is briefly shorter, so the Diary's `measure()` and the chat's swap
(`AskLoader`) put the reader's scroll back, and a Work sheet's id is on its
untilted item.
Firefox (1440) is opt-in, `E2E_FIREFOX=1`: its headless build cannot start on
this Mac. Needs `pnpm exec playwright install webkit firefox` once, and Node ≥
22.12 (`engines`; the shell's default nvm Node may be older).

For any UI change, also run `pnpm build && pnpm shots <label>` and look at the
contact sheet in `design/.shots/<label>/index.html` (nine widths, day and
night, key states) against the board; `pnpm shots --diff <before> <after>`
for a change meant to move nothing.

Also run `pnpm perf` against a production build for any change that could add
JavaScript, and record the row in
[docs/feedback-tracker.md](docs/feedback-tracker.md). Read the `JS at load`
column first: it is the primary leak detector, and a move of more than a
kilobyte or two means something moved into the initial bundle. The 8 s `JS`
total also counts chunks fetched on idle. `pnpm perf` prints a skipped-response
count and a `content-length` cross-check beside its own total; a run reporting
any skipped responses is under-reported and must not be recorded.
