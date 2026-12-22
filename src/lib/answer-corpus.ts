import { sectionExpansions, subjectExpansions } from "@/content/answer-expansion";
import { companions, now, origin } from "@/content/portfolio";
import { nowAsOfLabel } from "@/lib/now";
import {
  careerIndexable,
  education,
  profile,
  projectsIndexable,
  skillsIndexable,
} from "@/lib/answer-sources";

/**
 * The retrieval corpus for "Ask this site" — every document `src/lib/answers.ts`
 * ranks, built once from the content layer and nothing else.
 *
 * This used to live inside `answers.ts` itself. It moved out because the two
 * halves of that file had genuinely different jobs and different reasons to
 * change: this module answers "what can be asked about", and `answers.ts`
 * answers "given a question, which of those documents is the best match". A
 * corpus expansion — a new career fact, a new philosophy passage — never has
 * to touch the ranking engine, and a ranking change never has to touch this
 * file. `tests/lib/scoring-excerpt.test.ts` pins the engine half verbatim,
 * which is a second, concrete reason the two should not share a file: it
 * would otherwise be pinning lines that have nothing to do with what it's
 * protecting.
 *
 * ## What counts as a document here
 *
 * Every `text` below is a verbatim string from `src/content`, a mechanical
 * join of a handful of its fields (`"${a}: ${b} → ${c}."`, the same pattern
 * the original metric and education documents already used). Nothing
 * here is composed prose invented for search — see `tests/lib/answers.test.ts`,
 * which asserts every returned answer is a member of the exact set of strings
 * the content layer can produce.
 */

export interface Document {
  readonly text: string;
  readonly source: string;
  /**
   * Where to send a reader who wants to see this in context — the `id` of one
   * of the page's sections, which `AskThisSite` turns into `#<sectionId>`.
   * **Both or neither.**
   *
   * ## What this promises, precisely
   *
   * That the named section renders **the subject this text belongs to**: the
   * career entry, the project, the About prose. It does *not*
   * promise the sentence itself is printed there, and for a good number of
   * documents it is not — measured at round 18, 38 of the 54 career and
   * education documents quote a field the page does not render. Since round 21
   * phase 5 every entry is a row on the Record, which opens to its impact lines
   * (or, with none, its `context`), technologies and case studies; an entry's
   * `learned` line is still rendered nowhere on the page. A reader who follows
   * "More on this in Record →" from one of those lands on the entry's row, which
   * is where to read about it, and is not nothing, but is not the sentence.
   *
   * That is a known gap rather than a settled design, and the fix the plan
   * prefers is to render the sentence rather than to re-point the link (the
   * precedent is `profile.positioning`, two paragraphs down). Doing it means
   * putting `learned` into the Record's rows, which is a change to what the
   * page *says* and belongs to whoever owns that.
   *
   * ## Omitted entirely for the skills evidence lines
   *
   * Those six sentences are the one case where the weaker promise above also
   * fails: nothing anywhere on the page renders a skill category — `/resume`
   * prints each category's label and skill names but not its evidence line, and
   * the Journey draws no categories at all (round 18 retired the tree's roots,
   * the last place they appeared) — so there is no subject to send a reader to,
   * never mind a sentence.
   * They carry no section rather than a link that lies. See the skills loop at
   * the bottom of this file for why that was chosen over the alternatives.
   *
   * Round 20 Phase 3 added `profile.about`'s three paragraphs: the hero no
   * longer prints them and `/resume` never did, so they carry no section either.
   *
   * A document with no section is still retrieved and quoted; it just has
   * nowhere to send the reader.
   *
   * ## Never a compatibility anchor
   *
   * `#journey`, `#work`, `#skills` and `#workshop` all resolve — they are the
   * zero-size spans `CareerTree.tsx` and `Record.tsx` render for inbound links
   * they do not control — and no document may cite one. The career documents
   * cited `journey` until round 18's Task 13, then `tree`; since round 21 phase
   * 5 they cite `record`, the section that renders their rows, so that the compatibility anchors can be deleted the day
   * the bookmarks stop arriving without taking the chat's citations with them.
   * `tests/lib/answers.test.ts` holds that line.
   */
  readonly sectionId?: string;
  readonly sectionLabel?: string;
  /** The featured project whose sheet in Work this passage is about (round 39):
   *  where Moon's errand goes (`Errand.tsx`). */
  readonly sheetId?: string;
  /** Extra terms — a title, an employer — that should match without being
   *  part of the quoted answer itself. */
  readonly label: string;
}

/**
 * Assembles a document's search surface: the section's aliases, the subject's
 * aliases, and whatever is specific to this one field.
 *
 * The split matters. Section and subject aliases are inherited by every document
 * beneath them, so they have to describe the section or the subject. Words that
 * describe *this field* — "mistake" for a lesson, "metric" for a number — are
 * passed in here, because a subject-level alias would spread them across all of
 * that subject's passages and let the wrong one win. See the scope rule in
 * `src/content/answer-expansion.ts`.
 */
function label(sectionId: string, subjectId: string | undefined, ...local: string[]): string {
  return [
    ...(sectionExpansions[sectionId] ?? []),
    ...(subjectId ? subjectExpansions[subjectId] ?? [] : []),
    ...local,
  ].join(" ");
}

/** The cats' document text: fields only, in `companions` order. */
export function companionsText(): string {
  return companions.map((cat) => `${cat.name}, ${cat.coat}, belongs to ${cat.belongsTo}: ${cat.habit}`).join(" ");
}

export function buildDocuments(): Document[] {
  const docs: Document[] = [];

  // No section: round 20 Phase 3 took these paragraphs out of the hero, and
  // nothing else renders them, so "More on this in About" would send the reader
  // to a section with none of the prose. Indexed as before (`label("about", …)`
  // is the search surface; `sectionId` is not), the same call as the skills
  // evidence lines at the bottom of this file.
  for (const paragraph of profile.about) {
    docs.push({
      text: paragraph,
      source: "About, in my own words",
      label: label("about", undefined, profile.name, profile.title),
    });
  }

  // The site's one-line positioning, rendered as the hero's one paragraph, under
  // the headline in its identity column (HeroIdentity). It was the last sentence of `about`
  // before round 18 and so was indexed with it; it is rendered there again,
  // which is what makes the "More on this in About" link on an answer truthful.
  // tests/sections/Hero.test.tsx holds it.
  docs.push({
    text: profile.positioning,
    source: "About, in my own words",
    sectionId: "about",
    sectionLabel: "About",
    label: label("about", undefined, profile.name, profile.title),
  });

  // No section: round 21 retired the hero terminal that printed `focus`, and
  // nothing else renders it — the same call as `about` above.
  docs.push({
    text: profile.focus,
    source: "About, in my own words",
    label: label("about", undefined, "focus", "areas", "specialism"),
  });

  // The flight itself: the one geographic fact the site makes, and the
  // question a visitor asks about almost anyone's background before they ask
  // anything else. `origin` (src/content/portfolio.ts) is a small typed
  // record, not a sentence — the fields are joined the same mechanical way
  // an education entry or a metric already is, never invented.
  docs.push({
    text: `${origin.from} to ${origin.to}, arrived ${origin.arrived}.`,
    source: "Origin story",
    sectionId: "about",
    sectionLabel: "About",
    label: label(
      "about",
      "origin",
      "origin",
      "originally",
      "from",
      "hometown",
      "immigrant",
      "immigrated",
      "moved",
      "vietnam",
      "vietnamese",
      origin.from,
      origin.to,
    ),
  });

  // Philosophy the section is gone (round 16), but this line is still
  // rendered live on the business card in #contact, so the document stays and
  // cites Contact, where a reader following the link finds the sentence. It
  // cited About while the hero's margin rail printed it (and, until round 18,
  // the career tree's plinth); round 20 removed the rail.
  //
  // The words below used to live on `sectionExpansions.philosophy`, spread
  // across every document the old section contributed. With only this one
  // line left, they belong here instead, field-specific rather than
  // section-wide — the same scope rule this file's own banner states.
  docs.push({
    text: profile.philosophy,
    source: "The idea everything here hangs from",
    sectionId: "contact",
    sectionLabel: "Contact",
    label: label(
      "contact",
      undefined,
      "believe",
      "thinks",
      "philosophy",
      "value",
      "belief",
      "believes",
      "principle",
      "mindset",
      "approach",
      "decide",
      "decision",
      "choose",
      "judgement",
    ),
  });

  // The two cats (`companions`): each one's name, coat, owner and habit, joined
  // mechanically like the origin flight above. No section: they walk the page
  // in the companion layer, which no section renders, so — like the About
  // paragraphs — there is nowhere to send the reader. Their own vocabulary is
  // local, under no section's expansions, so they cannot pick up About's
  // "who is he" words and steal those questions.
  docs.push({
    text: companionsText(),
    source: "The two cats",
    label: label("companions", undefined, "cat", "cats", "pet", "pets", ...companions.map((cat) => cat.name)),
  });

  // Career rows go in before the case studies. Equal scores keep corpus
  // order, and a role's impact lines are the most concrete statements the site
  // makes: asked "what did you build at DoorDash", "Built an agent-driven
  // onboarding workflow…" tied a case study's problem statement and lost on
  // order. Measured, not argued: the eval's other 30 cases kept their ranks
  // but one ("how many retailers", 4 → 5). A tie-break on passage length was
  // tried first and cost 13 points of recall@1, because ties are everywhere in
  // a corpus this small.
  for (const entry of careerIndexable) {
    const where = `${entry.role}, ${entry.organization} · ${entry.dateRange}`;
    const shared = [entry.role, entry.organization, entry.type];

    if (entry.summary) {
      docs.push({
        text: entry.summary,
        source: where,
        sectionId: "record",
        sectionLabel: "Diary",
        label: label("journey", entry.id, ...shared, "did does responsibility"),
      });
    }

    // The impact lines were reachable from `answer-sources` but never indexed,
    // which meant "what has he actually delivered at DoorDash" could only be
    // answered by the one-line context blurb. They are the most concrete
    // statements any career entry makes, so they are also the most answerable.
    for (const claim of entry.impact) {
      docs.push({
        text: claim,
        source: `${where} — impact`,
        sectionId: "record",
        sectionLabel: "Diary",
        label: label(
          "journey",
          entry.id,
          ...shared,
          "impact result achievement delivered accomplished",
        ),
      });
    }

    if (entry.learned) {
      docs.push({
        text: entry.learned,
        source: `${where} — what it taught me`,
        sectionId: "record",
        sectionLabel: "Diary",
        label: label("journey", entry.id, ...shared, "learn lesson learned learning takeaway realised"),
      });
    }
  }

  // Round 18: Selected Work went, and its case studies lived on the Record
  // (the Diary) until round 32 brought the featured ones back as Work: those
  // link to `#work`, the rest to `#record` (`home`, below). The `label()`
  // calls below still pass "work" as their first argument on purpose: that
  // argument picks the vocabulary in `sectionExpansions`, which is what a
  // query matches against, and is not the link target. Re-keying it would
  // change retrieval, not just where "More on this in …" lands.
  // Every passage of a case study carries its employer's name as an alias,
  // not only its problem statement: "what did you build at DoorDash" has to be
  // able to reach the evidence, which is where what was built is written. The
  // name is the subject's identity, not boilerplate this file writes (compare
  // `source`, in answers.ts).
  for (const project of projectsIndexable) {
    // Round 32: a featured case study is shown in Work, so its passages send
    // "More on this in …" there; the others stay with the Diary.
    const home = project.featured
      ? ({ sectionId: "work", sectionLabel: "Work", sheetId: project.id } as const)
      : ({ sectionId: "record", sectionLabel: "Diary" } as const);
    const where = project.organization ? `${project.title} — ${project.organization}` : project.title;

    docs.push({
      text: project.problem,
      source: `${where}, the problem`,
      ...home,
      label: label(
        "work",
        project.id,
        project.title,
        project.organization ?? "",
        project.technologies.join(" "),
        "problem",
        "challenge",
      ),
    });

    docs.push({
      text: project.learned,
      source: `${where}, what it taught me`,
      ...home,
      // "wrong", "mistake" and "hindsight" belong here rather than on the
      // project: this is the one passage per project that actually answers
      // "did anything go wrong", and at subject level the words would land on
      // the problem statement too and outrank it.
      label: label(
        "work",
        project.id,
        project.title,
        project.organization ?? "",
        "learn lesson learned learning takeaway wrong mistake failed failure hindsight differently again",
      ),
    });

    for (const claim of project.proof) {
      docs.push({
        text: claim,
        source: `${where}, evidence`,
        ...home,
        label: label("work", project.id, project.title, project.organization ?? "", "result impact outcome proof evidence"),
      });
    }

    // Two of the five deep-dive fields `CaseStudy.tsx` renders and nothing
    // indexed. Their only path into the corpus was the agent-station documents
    // round 18 deleted with the Workshop, which left a visitor able to read
    // them on the page and unable to find them by asking. Each carries
    // field-specific vocabulary rather than subject-level aliases, for the
    // reason the banner above gives: at subject level "assumed" would land on
    // the problem statement too.
    //
    // **Two, not five, and the other three were measured rather than argued
    // about.** Against `tests/lib/answers-retrieval.test.ts` at 30 cases
    // (baseline recall@1 73.3% / recall@3 93.3% / recall@5 96.7% / MRR 0.823):
    //
    //   assumption          73.3 / 93.3 / 96.7 / 0.823   byte-identical
    //   pathsExplored       73.3 / 93.3 / 96.7 / 0.822   one case 6 -> 8
    //   nextQuestion        63.3 / 93.3 / 93.3 / 0.772   three cases 1 -> 2
    //   constraints         66.7 / 93.3 / 93.3 / 0.782   three cases 1 -> 2
    //   decisions           66.7 / 93.3 / 96.7 / 0.784   two cases 1 -> 2
    //   all five together   56.7 / 93.3 / 93.3 / 0.713
    //
    // Each rejected set pushes documents that were already rank 1 down by
    // exactly one place, and the scores say why — two different mechanisms, one
    // benign and one not. Measured on `constraints`:
    //
    //   "mendix"  the Schaeffler constraint line ties the gold skills-evidence
    //             line to four decimals (4.0604 both) and wins the tie on
    //             corpus insertion order, because these blocks are pushed
    //             before the metrics. Same shape for "azure" (3.5610 three
    //             ways). Nothing was out-reasoned; the order changed.
    //   "did anything go wrong on the projects"  the DoorDash constraint line
    //             *outscores* the three lesson lines that answer the question,
    //             3.5304 against 2.3720. That one is a wrong answer winning.
    //
    // The second mechanism is the `watchFor` finding again in a milder form:
    // text whose vocabulary the corpus already has costs ranking where it is
    // not the answer and earns recall nowhere the eval can see. The floors are
    // not the thing to move — see the note at the top of the retrieval test —
    // so these three stay rendered-but-unindexed, which is the honest state and
    // is recorded here rather than left to be rediscovered.
    if (project.assumption) {
      docs.push({
        text: project.assumption,
        source: `${where}, the assumption it rested on`,
        ...home,
        label: label(
          "work",
          project.id,
          project.title,
          project.organization ?? "",
          "assumption assumed assume believed guess bet premise riskiest",
        ),
      });
    }

    // No rejection vocabulary here, deliberately. The label used to carry
    // "rejected ruled out", and the **last element of every `pathsExplored`
    // array is the path that worked** — "this is what worked", "this is what
    // held up over months". So "what alternatives did he rule out" was
    // retrieving the accepted approach under a rejection label; the `source`
    // stayed honest, so no answer was false, but the match was.
    //
    // The alternative was to label by index — rejection terms on all but the
    // last element — and it is not taken, because "the last one is the one that
    // worked" is an authoring convention these four arrays happen to follow, not
    // something the type enforces. A fifth project that ordered its paths
    // differently would get the wrong label with nothing to notice. Words that
    // are true of every element of the array are the version that cannot drift.
    for (const path of project.pathsExplored) {
      docs.push({
        text: path,
        source: `${where}, the paths explored`,
        ...home,
        label: label(
          "work",
          project.id,
          project.title,
          project.organization ?? "",
          "alternative option considered weighed explored tried approach other way",
        ),
      });
    }

    for (const metric of project.metrics) {
      docs.push({
        text: `${metric.label}: ${metric.before} → ${metric.after}.`,
        source: metric.source,
        ...home,
        label: label(
          "work",
          project.id,
          project.title,
          project.organization ?? "",
          metric.label,
          "metric number measured before after improvement",
          // Every metric cites "Résumé — …" as its provenance, and "resume" is
          // about as likely a query as exists on a portfolio. Spelled without
          // accents on purpose: the tokenizer folds the content's "Résumé" onto
          // this, so both spellings land on the same term.
          "resume cv curriculum vitae",
        ),
      });
    }
  }

  for (const school of education) {
    docs.push({
      text: `${school.credential}, ${school.institution} (${school.dateRange}).`,
      // The degree is a career entry, a row on the Record, and
      // #resume is no longer a section on the page — linking there would be a
      // dead anchor.
      source: "Education",
      sectionId: "record",
      sectionLabel: "Diary",
      label: label(
        "journey",
        "usc-degree",
        school.institution,
        school.credential,
        "education degree study university school studied graduated",
      ),
    });
  }

  // Skills were not indexed at all, so "what languages does he know" — about as
  // ordinary as a portfolio question gets — returned nothing. The evidence line
  // is the document rather than the skill list, because a bare list of names is
  // a fact about the page and the evidence is an actual answer; the names still
  // reach the index through the label.
  //
  // Round 18: the Skills section is gone, and `category.evidence` is rendered
  // nowhere on the site: `/resume` shows each category's label and skill names
  // but not the evidence line, and the Journey does not draw the categories at
  // all — the tree's roots were retired with the rest of round 18's subtraction.
  // So these documents carry
  // NO section: a "More on this in Journey" link would send the reader to a section
  // that contains neither the sentence nor the category, which is the same
  // defect `profile.positioning` had (indexed, rendered nowhere, citation lying
  // about where to find it). They stay indexed — retrieval is unchanged, and
  // `label("skills", …)` keeps selecting the skills vocabulary.
  //
  // **Settled in round 18's Task 13: section-less is the answer, not a
  // placeholder.** Three options were on the table and the retrieval eval
  // cannot choose between them — `sectionId` is not part of a document's search
  // surface, so recall@1/3/5 and MRR are byte-identical whichever is picked
  // (73.3% / 93.3% / 96.7% / 0.823 over 30 cases, before and after). So it was
  // decided on cost and on honesty instead:
  //
  //  - *Render the evidence on `/resume` and cite the route.* The precedent fix,
  //    and rejected here on blast radius: `sectionId` means "a section of the
  //    single page" to five more places than this file — `answers.ts`'s
  //    `Answer`, `AskThisSite.tsx` twice, `answer-code.ts` twice, the
  //    `/api/ask` route, plus `scoring-excerpt.ts`, whose text a test pins —
  //    and a route destination is a second *kind* of citation that every one of
  //    them would have to learn, for six documents out of 132. It also sends a
  //    reader mid-conversation off the page they are reading, which no other
  //    citation does.
  //  - *Re-home the evidence into the Journey.* The better answer, and not a
  //    refactor's to make: it changes what the section says. Left to the owner,
  //    along with the wider gap described on `Document.sectionId` above.
  //  - *Leave them section-less.* What is shipped. A document that is retrieved,
  //    quoted and attributed with no "More on this in …" link is the one option that
  //    states exactly what is true.
  // What I am doing now: the hero's receipt since round 30 (`#now`, on About;
  // the oak held it in rounds 26 and 27). A mechanical join of the item's
  // fields, like a metric's. Its label words are the item's own and two that
  // only ever mean "now" ("now" itself is a stop word); generic ones ("work", "project") would cost
  // precision everywhere and are left out (see CLAUDE.md, round 16).
  for (const item of now.items) {
    docs.push({
      text: `${item.name}, ${item.status}: ${item.line}`,
      source: `What I'm doing now, ${nowAsOfLabel()}`,
      // Citations name a section; the receipt (`#now`) is on About.
      sectionId: "about",
      sectionLabel: "About",
      label: label("now", undefined, "lately", "these days", item.name, item.status),
    });
  }

  for (const category of skillsIndexable) {
    docs.push({
      text: category.evidence,
      source: `Skill category — ${category.label}`,
      label: label(
        "skills",
        category.id,
        category.label,
        category.skills.join(" "),
        "know knows used uses familiar",
      ),
    });
  }

  return docs;
}
