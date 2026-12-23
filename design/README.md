# Design

Where a UI change is decided before it is built. The site imports nothing from
here.

## Design before code

Every significant UI change goes through these, in order:

1. **Board first.** Sketch it for desktop and for a phone (and the bands
   between, if they change) in `round-NN-…/vN/boards/`. A board is a small
   responsive HTML page drawn with the site's real tokens, fonts and copy;
   drawings that already exist are labelled boxes. Where a layout does not
   change, the as-built screenshot is the board.
2. **Review.** Put desktop and phone side by side on the round's `index.html`,
   next to the site as built. Settle layout, hierarchy and interaction there.
   Thien approves before anything in `src/` changes.
3. **Build** to the approved board, in the system
   ([system/README.md](system/README.md)): the three breakpoints, the type
   roles, the aliases. One implementation that adapts, not a desktop one and a
   phone one, unless the interaction really differs.
4. **Look at it.** `pnpm build && pnpm shots <label>` captures nine widths
   (320 – 1920), day and night, and the key states into
   `design/.shots/<label>/index.html` (not committed). Compare with the board.
   `pnpm shots --diff <before> <after>` proves a change that should move
   nothing. UI work is not done until the screenshots have been looked at.
5. **Keep this current.** If the build differs from the board, copy the board
   to `vN+1` and redraw it; if a rule changes, change `system/README.md`.

Mobile is not a smaller desktop: each band in `system/README.md §1` has its
own composition. Prefer a small reusable change to a rewrite, and ask what a
change does to the other three sections before making it.

## What is here

| Path | What |
|---|---|
| [`system/`](system/) | The responsive system: [`README.md`](system/README.md) (the rules), `index.html` (specimen, both themes), `states.html` (component states, captured), `tokens.css` (generated from `globals.css` by `pnpm design:tokens`; never edited) |
| [`round-47-job-post/`](round-47-job-post/) | Bring me the job post (Thien, 2026-12-23): a post pasted on the notepad, what I've worked with ringed in pen, tested on 20 real posts first. Built. |
| [`round-34-proof/`](round-34-proof/) | Proof that runs, from the 2026-12-03 "wow" ideas: a fifth Work sheet about this page (the repo as a tree slice, one ring a week spaced by its commits; tests, widths, Lighthouse and layout shift as small drawings; 799 commits) and the feasibility case page's lead drawing as a five-step "Run it" built from `workflow.after`, telling the project's own blind-spot lesson. v1 drawn 2026-12-03 ([v1/index.html](round-34-proof/v1/index.html)). **Approved by Thien the same day ("Approve, build", with A, the committed `colophon.json`, and D, Run it on the case page only) and built.** Building, Thien added: "We don't want to expose to much internal work". So the run's lanes carry no findings and show only what the page already publishes. v2 redraws the boards as built ([v2/boards](round-34-proof/v2/boards/)): the sheet's block says "Colophon", not "5 of 5" (the case studies stay "n of 4"); its title comes first on a phone; it carries a "Checked …" line with the dates; the run has no clock row, because the sheet's big number above already says it |
| [`round-39-errand/`](round-39-errand/) | The cats run the chat's errands (Thien, 2026-12-22: "How to make the UI site more attractive interactive and AI agents world?", then "Draw the boards"). The answer lands at once, as now; the clipping whose source has a Work sheet carries "Moon, take me there", and a press walks Moon there while the page glides, the errand slip (the chat's own ticket stub) at the window's foot with Stop, then "Back to my question"; the answer's number is ringed on the sheet. One line says what the search did ("read 144 notes, kept 3"). No model. Needs two things of the search: "show me" stripped from a question (today "Show me the scraper work" answers with Conscea, whose recording "shows only" its protocol), and an answer that knows its sheet, not only its section. v1 drawn 2026-12-22 ([v1/boards/errand.html](round-39-errand/v1/boards/errand.html), playable; the screens are the site as built with the new pieces drawn on). **Approved ("Build it") and built 2026-12-22. Two differences from v1: when the clipping does not quote the sheet's number nothing is ringed and the slip says "Here's the work it's about."; and on a phone the pad sits 16px lower, so the cats clear the bánh tét's caption.** |
| [`round-38-diary/`](round-38-diary/) | The Diary holds still (Thien, 2026-12-18, at 1000px: "It looks very still clumsy and the books is changing size when I paginating"). Measured the same day: below 1024 the book is as tall as the page on show (round 25), so it jumps 464 → 1205px as you turn; on the spread it is page 1's height, 1411px, taller than a 900px window; every entry page fits in 325–915px. v1 ([v1/boards/diary.html](round-38-diary/v1/boards/diary.html), previews in [v1/previews](round-38-diary/v1/previews/)): one height at each width (the tallest entry page there), page 1 laid out to fit it (slice beside its notes, or over them on a phone; no strings), the contents in two columns where the page is wide and on two pages on a phone, and the spread from 48rem instead of 64rem. **Approved by Thien the same day ("Yes, build it") and built.** v2 redraws it as built ([v2/boards/diary.html](round-38-diary/v2/boards/diary.html)): the spread's switch is a named query (`BAND.spread`, 48rem), not a fourth band; the contents runs on to a second page wherever a page is under 28rem (the 768 spread too, not only phones), and with JavaScript off it is one page; page 1's fifth note sits under the slice; page 1 is still the tallest page by 8–98px. |
| [`round-37-receipt-certs/`](round-37-receipt-certs/) | Thien, 2026-12-17: the first chapter says Việt Nam (the province stays in `origin.from`); "the 2025-Now I would make that more interesting and distinguished between each current work"; "I previously have certificates and stuff, could we have a page". v1 drawn the same day ([v1/boards/board.html](round-37-receipt-certs/v1/boards/board.html); as built in [v2/boards/board.html](round-37-receipt-certs/v2/boards/board.html)): A, receipt lines (number, name, leader, status as a price); B, `/certificates`, a stamp album, linked from the Diary's stamps page. **Approved by Thien the same day ("Yes, build it").** Building, v1's receipt turned out to assume round 30's wider paper: since round 36 it is about 150px at every width, so a name and its status do not share a line. Thien chose till codes (BUILD, TEST, PROTO, SCRAPE, the word read aloud), no numbers or leader, a long name's code under it and dotted rules between lines. The album as drawn, scans first, a podium on an award with a scan, five across from 60rem of album. Then, the same day, Thien: "Add it to the header beside Résumé" and "Should we make it to on main screen… This is achievement, nothing to hide!": the album became a section of the home page right after Work (`#certificates`, not a nav stop), with a Certificates slip beside the Résumé from 1024 and in the phone menu; the separate page went before it shipped. Thien on that build: "It looks dog shit" (a white box of stamps, icons instead of the certificates, three empty mounts). [v3/boards/album.html](round-37-receipt-certs/v3/boards/album.html), approved the same day ("Yes, build v3"): no box; the real scans as prints taped onto the sky, newest first, an award's place as an inked tag; the three with no scan as rosettes; heading "The real ones.". |
| [`round-36-now/`](round-36-now/) | What I am doing now, highlighted (Thien, 2026-12-16: "for those current in stack … have it clearly more highlight on the page"). Work opens with "On the pass now.": one kitchen order ticket per `now.items` entry under a steel rail, the pass the site is named for (number, since when, name, role or stack, a few words, a status stamp, one link; no figures). Game Studio joins as a fifth item; DoorDash leads (the full row on a phone, two columns from 640, one of five from 1280). "What I built." moves down over the case studies. The hero's receipt keeps its place as five names, one line each, shorter than before; its back points to the tickets. v1 drawn 2026-12-16 ([v1/boards/now.html](round-36-now/v1/boards/now.html)). **Approved by Thien the same day ("Yes, build it") and built.** [v2/boards](round-36-now/v2/boards/now.html) redraws it as built: under 20rem of rail (a 320 phone) one ticket a row, so no name is cut, and a narrow ticket puts its date under its number. |
| [`round-35-skills/`](round-35-skills/) | The oak holds skills, not results (Thien, 2026-12-04: "I don't like dups info like that"; "The Skills as it grow"). "The skills, as they grew.": six manila tags in Thien's order (Scraping, Full stack, Agents, Models, Teaching, and Next: what I am building and learning now); each with three tools, a "since" date stamp and the places I used it as rubber stamps, a Work sheet's stamp linking to it. Every number lives once, on Work. v1 drawn 2026-12-04 ([v1/boards](round-35-skills/v1/boards/), previews in [v1/previews](round-35-skills/v1/previews/)). v2 drawn the same day from an outside critique Thien passed on ([v2/boards](round-35-skills/v2/boards/)): the oak forks and every skill hangs from a twig of its own; each skill its own paper (field tag, graph ruling, luggage label, specimen card, notebook page, an unfinished torn tag) with a small ink drawing, manila and kraft only; a carved "TL · 2018"; a year rail that scrubs Watch it grow; on a phone a winding trunk with tags on alternate sides. Not taken: achievements on the tags (duplicates Work), icons and coloured papers. Approved and built 2026-12-04. The build differs from v2, so [v3/boards](round-35-skills/v3/boards/) redraws it: the places are plain underlined lines, three at most (Thien, mid-build: "don't make it overwhelm"); Teaching's punched holes dropped (they read as bullets); Agents is "since 2025" (computed from the DoorDash entry); the rail shows the beat years only; the phone's trunk is straight, the tags staggered either side of it |
| [`round-33-desk-and-slice/`](round-33-desk-and-slice/) | Two layout fixes from the 2026-12-02 look at the shots: Contact from 1280 as one desk with no empty corners (the picture side drawn to its foot; the Ask notepad moved up under my card) and the Diary's page 1 from 496px of page (the five notes in an arc round the slice with a clear gutter, each string a straight thread along the slice's radius). Below those widths nothing changes. v1 drawn 2026-12-03 ([v1/index.html](round-33-desk-and-slice/v1/index.html)). **Diary approved by Thien the same day and built**, with a "← Contents" link beside the page count once the reader has turned past page 2 (Thien: "build both"). The build keeps the notes' as-built arrangement (two down the right, three across the foot) with an 18-unit gutter and 192-unit cards, rather than v1's arc, because the page's text does not shrink with the page at 1280. **Contact approved and built the same day** with the notepad in the corner (Thien: "build Contact with the notepad in the corner"); the pond under the picture is `postcard-pond`, and the bánh tét sits at the desk's foot under the postcard |
| [`round-32-work-first/`](round-32-work-first/) | The work, first ([audit.md](round-32-work-first/audit.md), from an outside audit Thien pasted): the four written case studies in a new Work section after About and on `/work/<id>` pages; my name over the unchanged h1 (from 1024 the hint moves above the line to make room); Work and a Résumé slip in the header, the phone menu recomposed for five stops; an optional note on the postcard. Thien's answers, 2026-11-22: the Work section, all four, the name line, the Résumé, the cleanup, the note, Safari and Firefox runs. v1 drawn 2026-11-22 ([v1/index.html](round-32-work-first/v1/index.html)): text cards (A, tickets on a rail; B, clipped sheets). v2 the same day, at Thien's word ("I want to show case instead of bunch of text… Nobody is read it"): each case study is a drawing computed from its own numbers, with a title, one number and a caption, and a case page is a story of drawings with the prose closed under "The long version" ([v2/index.html](round-32-work-first/v2/index.html)); hero and contact boards unchanged from v1. **Approved by Thien the same day ("Yes, build v2")** and **built 2026-11-23**. v3 redraws where the build differs ([v3/index.html](round-32-work-first/v3/index.html)): on a phone my name line is a byline under the h1 (over it, the h1 and the line both ran into the sun), the grid is fainter (7%) so muted ink keeps 4.5:1 on a line, figure captions are left off a sheet, the agents' stamp drops under its lanes on a 320 sheet |
| [`round-31-front-door/`](round-31-front-door/) | What people meet before the page ([audit.md](round-31-front-door/audit.md)): the share card a link shows, a black template until now, redrawn in the day sky with the DoorDash ticket from the oak (A: the name; B: the h1; the paper tab icon as an optional extra), and the GitHub front door as a review sheet of every public text (repo website, description, topics, README opening, profile README and fields). Audience, by Thien: software engineering and AI agent work. v1 drawn 2026-11-21 ([v1/index.html](round-31-front-door/v1/index.html)). **Approved by Thien the same day** (B, the paper icons, the font download, the GitHub texts as written) and **built 2026-11-22**. The build differs from v1 in one place: the home-screen icon's paper fills the square with the ink edge inside it, because iOS shows transparency as black |
| [`round-30-now-hero/`](round-30-now-hero/) | What I'm doing now, on the first screen: the field tag's Status row says what is growing instead of "Still growing / 4 seedlings ↓". A: the two items that say the most (a `hero` flag in the content), then "+2 more on the oak ↓"; B: all four. The crate on the oak stays. v1 drawn 2026-11-20 ([boards/hero.html](round-30-now-hero/v1/boards/hero.html)). v2, the same day, replaces it at Thien's word ("I mean these", the chapters): every chapter front reads year → place → a few words, the receipt becomes "2025 – now" with the list as line items and takes `#now`, and the crate on the oak and the field tag's link go ([boards/chapters.html](round-30-now-hero/v2/boards/chapters.html)). **Approved by Thien the same day ("Build v2") and built.** v3 redraws v2 as built: the receipt shows no title (read aloud only) and no total line, so it is no taller than its neighbours, and from 1280 it is a third wider than the other three, so each item is one line ([v3/boards/chapters.html](round-30-now-hero/v3/boards/chapters.html)) |
| [`round-29-craft/`](round-29-craft/) | The furniture left after round 28 ([audit.md](round-29-craft/audit.md)): the one `--control` as a printed ticket, the card's pills as index labels, the Ask as a real notepad sheet, the Diary's page-1 notes shaped by kind, paper that lifts on hover and focus, and the footer as the bank the page stands on. v1 drawn 2026-11-07, **approved by Thien the same day** ("Build all six", the recommended option for each open decision) and **built the same day** ([v1/index.html](round-29-craft/v1/index.html)). The build differs from v1 in two places: the nursery's markers do not lift (nailed to their sticks, one is a link), and the footer keeps the contrast tone's ground and inks, so no new alias or contrast pairing was needed |
| [`round-28-finish/`](round-28-finish/) | Finishing after the round-28 audit ([audit.md](round-28-finish/audit.md)): the hero's four chapter tags as four different objects (seed packet, boarding stub, library card, receipt), and Contact as one desk (card clipped to the postcard, the Ask as a notepad sheet under it, one red). v1 drawn 2026-11-07. **Approved by Thien the same day** ("Build A and B", with the recommended option for each open decision; the "AI engineer" positioning left as it is). **Built 2026-11-07**; where the build differs from v1, v2 redraws the hint and the Ask as built ([round-28-finish/v2/index.html](round-28-finish/v2/index.html)) |
| [`round-27-tags/`](round-27-tags/) | Every oak tag as option A (manila, brass eyelet), the year as a date stamp, one or two strings, nothing repeated exactly, lines cut to a few words. v1: the new growth as a tighter shoot. v2: the new growth as seedlings at the oak's foot, in a nursery crate (B2) or in pots on a bamboo bench (B4), no caption or date; the shoot band is gone. Thien picked B2 and approved, 2026-11-07; built the same day |
| [`round-26-now/`](round-26-now/) | New growth: what I'm doing now, on a shoot of the oak. Approved by Thien 2026-11-07 (recommended options); built the same day. The build moves the caption beside the shoot's foot and the oak down 360 units, not 300 |
| [`round-25-responsive/`](round-25-responsive/) | The audit and the tablet and laptop boards |
| [`round-21-outdoors/`](round-21-outdoors/) | The original day and night boards |
| `.shots/` | Captures from `pnpm shots`, gitignored |

Each round gets a folder; each approved state of that round gets a `vN`
folder. Never edit an older version in place: copy it to `vN+1`, change the
copy, and record what changed below.

## round-25-responsive — the middle bands

Review page: [round-25-responsive/v1/index.html](round-25-responsive/v1/index.html)
(published, private: https://claude.ai/artifact/5WXE5X1oL6jC4UXrRLJswG)
Audit: [round-25-responsive/audit.md](round-25-responsive/audit.md)

| Version | Date | What it is |
|---|---|---|
| [v1](round-25-responsive/v1/) | 2026-11-05 | Audit at nine widths; boards for the hero (tablet), the Journey (tablet, laptop, and a board that scales from 1280), the Diary (a phone page at its own height, the spread from 1024) and Contact (the field pair, the card on a tablet, the postcard on a laptop). **Built 2026-11-06** (the review page's first section is the site now, with where the build differs from the boards). **Approved by Thien, 2026-11-05** (the About direction explicitly; the other boards with the recommended option for each open decision). Revised the same day after his first look: the About board is redrawn for phone and tablet (the line strung between two supports that stand in the ground; tags hung naturally, not on a ruler). |

Each version holds:

- `boards/` — one responsive sketch per section (`hero.html`, `journey.html`,
  `diary.html`, `contact.html`) on a shared kit (`board.css`, `board.js`).
  Open one in a browser and resize it; `?theme=night` for night, `?pins=off`
  to hide the numbered change pins. `<meta name="board-widths">` names the
  widths a board is drawn for.
- `previews/` — a PNG of every board at those widths
  (`pnpm shots --boards design/round-25-responsive/v1/boards`), and `built/`,
  the site as built at the time, as small JPEGs.
- `index.html` — the review page: audit, system, each board beside the site as
  built, and the decisions that are Thien's.

## round-21-outdoors — "The Pass, outdoors"

Live canvas (Claude Design): https://claude.ai/artifact/7qhYeRtHtWf3woKJPdH6sq
Spec: [docs/superpowers/specs/2026-10-18-round-21-outdoors-design.md](../docs/superpowers/specs/2026-10-18-round-21-outdoors-design.md)

| Version | Date | What it is |
|---|---|---|
| [v1](round-21-outdoors/v1/) | 2026-10-20 | Day and night boards for the hero (desktop and phone), the Journey, the whole record and Contact, as approved by Thien |

Each version holds:

- `boards/` — the canvas boards (`*.dc.html`) and `canvas.json`, the same
  files the Claude Design canvas publishes. They expect the canvas's
  `support.js`, so open them through the canvas; to view one locally, delete
  the `<helmet>` tags and open it in a browser.
- `previews/` — a PNG of every board (1440×900, phone boards 390×1800).
- `source/gen-nature.mjs` — the generator that draws every board, and
  `qr.svg`, the LinkedIn QR it embeds. Regenerate with
  `node source/gen-nature.mjs boards` (day) and
  `NIGHT=1 node source/gen-nature.mjs boards` (night).

The hero's and the Journey's drawings reach the page through
`scripts/draw-scenery.mjs`, which ports the generator's drawing functions and
writes `public/scenery/`.
