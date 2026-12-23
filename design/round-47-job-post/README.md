# Round 47: bring me the job post

Thien, 2026-12-23: "make more fun AI agents + LLM + RAG experience", then "Test and draw".
Approved and built the same day ("Build it"): `src/lib/job-post.ts`, `src/sections/Contact/JobPost.tsx`.

A visitor pastes a job post on the notepad. Every word in it that my content backs gets
circled in pen; a ring opens my own note about it, and Moon walks to the work.

## The test

20 real posts (early career, data, AI agents), 106 requirement lines. Graded by hand by one
reader (Claude), so read these as rough.

| | First 10 posts | 10 posts it was not tuned on |
|---|---|---|
| Today's search, a line at a time | 19 of 53 lines got wrong or weak evidence | not run |
| Named things only | 63 rings | 67 rings: 1 wrong, 2 shaky |

- Today's search matches words anywhere, so "5+ years" found the restaurant and "RAG, evals"
  found Selenium. It stays as it is for questions; job posts get the stricter rule.
- The rule: ring a tool only when a career entry's `technologies` names it, plus about 14
  authored phrases (full stack, data structures, AI agents). Each ring goes to that place.
- The wrong one: "vector databases" ringed my PostgreSQL. The build skips it.
- A plain word is not a no. It means I haven't written about it here, and the copy says that.
- It never judges years, degrees "or equivalent", or soft skills, and gives no score.

## Open

- AWS, MCP, REST, Git, Codex and Cursor are in `skillCategories` with no job beside them, so
  they get no ring until Thien says where he used them.

## Where the build differs from v1

- It opens on the first ring; "Next ring" brings the others into the window.
- The post is taped straight: a real one is long, and tilted it drifted past the window.
- My line says "once each", because a word said twice is ringed the first time only.
- The notes share one place as tall as the tallest, so the page holds still between rings.
- At 320 a phrase wider than the post is one ring over two lines.

The built states are shot by `pnpm shots` (`state-ask-job-post`), so there is no v2 board.

## Redraw

`node design/round-47-job-post/v1/boards/boards.mjs 3300` against `pnpm start -p 3300`.
