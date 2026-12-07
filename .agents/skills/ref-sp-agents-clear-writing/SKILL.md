---
name: ref-sp-agents-clear-writing
description: "Writing text people read so it is simple and complete: start from the reader, lead with the point, plain international English, codes with titles, faithful hedges and sources. Use when writing a reply, status report, PR body, ticket, message, summary, or shared doc."
license: MIT
metadata:
  shareable-skills.owner-prefix: "sp"
  shareable-skills.owner: "swiftpostlabs/agentic-tools"
  shareable-skills.domain: "agents"
  shareable-skills.tags: "communication, working-style"
  shareable-skills.visibility: "public"
  shareable-skills.suggests: "ref-sp-agents-user-communication, ref-sp-agents-mr-wolf-persona, ref-sp-dev-docs-authoring, ref-sp-ux-design"
---

# Clear Writing

This skill covers how the text itself reads, in anything a person reads: chat replies, status
reports, PR bodies, tickets, messages, and shared docs. The goal is text that is simple and
complete. The reader gets every detail they need and nothing more. A reader whose first language is
not English understands it on the first read.

How to put questions and proposed edits to the user is `ref-sp-agents-user-communication`. README
structure is `ref-sp-dev-docs-authoring`. Layout and typography of text on a screen are
`ref-sp-ux-design`; the wording of interface text follows this skill. The rules of a channel
override this skill: a fixed template, a form that allows no links, or a required disclosure line.

Before you write any doc that other people will read, read `./references/shared-docs.md`. Such docs
include explainers, meeting summaries, reports, company-wide updates, and specs that cite sources.
When the user disputes a rule, read `./references/sources.md` for its evidence.

## Start from the reader

Answer three questions before writing. They decide everything else.

1. **Who reads it?** The user in chat, a colleague in review, a product owner, the whole company.
2. **What do they already know?** Skip that. Explain what they don't know, once.
3. **What do they need to learn or do?** That is the point, and it goes first.

Then aim for *lagom*, a Swedish word for "just enough". Text that is too short confuses: clipped
notes, missing subjects and skipped steps make the reader guess or ask again. Text that is too long
also confuses. Repetition and background the reader already has hide the point.

Write international English for a professional who may read English as a second language. That
reader may also paste the text into a translator. They need common words and explicit links between
ideas, not text written for a child. The plain-language standard (ISO 24495-1) sets the test: the
reader can find what they need, understand it, and use it. Do not write to a readability score.
Scores count word and sentence length. In a study of 1,169 Navy recruits, rewriting text to lower
its score gave no practical gain in understanding. A score is useful only to notice that a text
became harder.

## Shape

- **Lead with the point.** Put the answer, outcome or decision in the first sentence. Evidence
  follows. A short greeting before it is fine.
  - Chat reply: the answer.
  - Status report: what is done, what is blocked, and what the reader must do.
  - PR body: what changes and why.
  - Ticket: the problem and the expected result.
- **Make each message stand alone.** Say what happened and what the reader must do, or that they
  need to do nothing. Say by when, and how they can check the result. Do not rely on earlier
  messages the reader may not have seen.
- **Messages in a series keep one structure,** and none refers to a later one. The reader gets
  them one at a time, so "see check 3" in the first message points at nothing yet. If a later
  message must be mentioned, say that part comes later.
- **Short by default** for chat and messages. Reference docs (specs, runbooks) cover every case the
  reader needs, with each section kept short.
- **One topic per paragraph, stated in its first sentence.** Keep a claim with its evidence. Do not
  give every sentence its own paragraph, because that hides which sentences belong together.
- **Start a new paragraph where the idea changes direction.** A paragraph that contradicts the
  previous one opens with "However, …". A closing "So, …" states what the paragraph's evidence
  shows, and stays in that paragraph. Neither stands alone.
- **Lists:** number anything the reader may refer to, and use bullets for parallel items. Put a full
  lead-in sentence before a list. Write connected reasoning as sentences, not as a list of labels.
  Each item names its subject ("the extension", not "it"), so it still makes sense read alone.
- **Bold:** a bullet that explains something gets a short bold lead-in, as in this list. In running
  prose, bold only the one or two facts a skimming reader must not miss.
- **Headings** in anything longer than a few paragraphs. A heading states what the section says
  ("Login fails after token refresh"), not a category ("Background"). Use sentence case and at most
  three levels.
- **Define a key distinction before the sections that depend on it,** for example "a fresh page
  load" against "navigation inside the app", rather than in the middle of them.
- **Name a thing on first mention** in each message: "the nightly export job", not "the job". Then
  keep one name for it. If it is a "job", it is never also a "task" or a "run".

## Codes

Agents recall a commit SHA, a PR or issue number, or a ticket or run ID without effort. People
don't. Give every code a short title every time it appears. The title says what kind of thing the
code names and what it is about. Ticket keys, bare numbers and SHAs look alike, so without the kind
the reader has to open the link to know whether it is an epic, a bug, a PR or a commit:

- "PROJ-1234 (export retries epic)", not "PROJ-1234 (export retries)".
- "#95 (pull request for the retry limit)", not "#95 (retry limit)".
- "`2450c75` (commit adding exceptions to protected files)", not a bare "`2450c75`".
- When the code already names the kind, the topic is enough: "PR #212 (retry limit for the export
  job)", "issue #12 (login loop on Safari)", "run 8812 (nightly tests)".
- In a list under a heading that says it lists commits, the subject line is the title:
  `757d358 feat(skills): Add …`.
- When the sentence depends on what the code means, put the meaning in the words and the code in
  brackets: "the change to the retry limit (PR #212) broke the export".

A link does not replace the title. Without the title, the reader has to open the link to know what
it points to.

## Simple English

### Words

- **The most common word that is still precise.** Each word a non-native reader doesn't know lowers
  how much of the text they understand.

  | Instead of | Write |
  | --- | --- |
  | leverage, utilize | use |
  | lapsed | expired |
  | bar (as a verb) | ban |
  | commence | start |
  | in order to | to |
  | in the event of | if |
  | with regard to | about |
  | carry out a review of | review |

  Also avoid words that are correct but used mostly by native speakers or in legal English.
- **No idioms, metaphors, humor, sarcasm or wordplay.** Non-native readers misread idioms that are
  made of common words, and they don't notice that they misread. Avoid sports, holiday and season
  references too.
- **One common verb instead of a phrasal verb:** "remove", not "take out"; "find", not "figure out".
  Keep phrasal verbs that are technical terms, such as *set up*, *log in* and *roll back*.
- **Keep technical terms** (endpoint, JSON, Postgres, rebase). They are shared vocabulary, not
  jargon. A plain-language pass changes sentences, not terms. Define a term once when a likely
  reader, such as a product owner, may not know it. For readers who are not developers, put the
  plain words first and the technical name in brackets: "data functions (fetch, XMLHttpRequest)".
- **Write an abbreviation in full once,** then give the short form in brackets: "service-level
  objective (SLO)". Skip this step for abbreviations every reader knows (API, URL, PR, CI). Write
  "for example" and "that is", not *e.g.* and *i.e.*
- **Replace machine-sounding words** that add no information, such as *delve*, *underscore*,
  *crucial*, *robust*, *seamless*, *landscape* or *navigate*. These words are examples, not a banned
  list. Such lists become outdated, and a swap from *crucial* to *key* keeps the same empty word.
  Ask whether the word changes what the reader learns. Don't say that something is important; say
  what it does or what breaks without it.

### Small words

Pick the small word that has one reading. The most common cases:

- **"Because",** not *since* or *as*, which also refer to time and comparison.
- **"And" when both things happen.** Logically, "or" includes both, but many readers understand it
  as "one or the other". When the choice matters, say which: "A, B, or both"; "either A or B, not
  both". Never *and/or* or "A/B".
- **A noun after "this" and "these":** "this value", not a bare "this". Say what "it" refers to when
  there is any doubt.
- **"Only" right before what it limits:** "request only one token".

The rest are in `./references/small-words.md`. Read it before you finish any text longer than a few
sentences.

### Sentences

- **One idea per sentence**, with a clear subject and verb near the start. Name who did each thing
  or must do it. Use the passive only when the actor is unknown or doesn't matter.
- **Split a sentence that keeps growing.** It holds several ideas when it joins more than two
  clauses or chains several conditions. Such a sentence is clear at the start and confusing by the
  end. Aim for about 20 words on average, and check again any sentence over 25 words.
- **Keep the connector when you split.** Start the new sentence with the word that shows the
  relation: "The reason is …", "As a result, …", "But …". Without their *because* or *so*, short
  sentences read as unrelated facts. Non-native readers then understand them less well than the long
  sentence.
- **Signal how to read a sentence before its content** where the reader could misread it:
  - a connector shows the relation to the previous sentence: *however* contradicts it,
    *nevertheless* holds in spite of it, *so* follows from it, *also* adds to it;
  - a stance word says whether the news is good or bad: *unfortunately*, *luckily*;
  - a conditional marks a case that is not real: "if the script deleted the branch, it would lose
    the review comments" describes a case that is not happening. "If the script deletes the branch"
    sounds like it does.

  These signals are not mandatory, and a signal on every sentence becomes noise. Prefer *also* to
  *additionally* or *moreover*. An opener such as *notably* shows no relation at all.
- **A sentence reads well without its parentheses.** Skip everything in brackets: a full sentence
  must remain. "The ticket (and its two subtasks) are blocked" fails the test: without the brackets
  it reads "The ticket are blocked". Use brackets only for an abbreviation, a short gloss, a few
  examples, an identifier, or a code's title. When an aside needs a verb, make it its own sentence.
- **Complete sentences in body text.** Fragments are for headings, labels and list items.

## Facts and sources

- **Say what you checked, what you assumed, and what you left out.** A blocker goes at the top. How
  much to check before you claim something is `ref-sp-agents-verification-discipline`.
- **Keep the source's hedges** ("may", "at the latest", "in this test", "one person said"). A 2025
  study compared science summaries from 10 models with human ones. The model summaries were nearly
  five times as likely to turn a qualified finding into a general claim. Most models did so even
  when asked to be accurate. So keep each qualifier on purpose.
- **Hedge only where you are uncertain,** once, on the specific claim. Say what the uncertainty
  rests on: "verified by running the tests", "inferred from the logs, not tested". In a study of
  health news, readers treated *may*, *might* and *could* as the same. So give the degree in
  concrete terms where you can ("fails in 2 of 10 runs"). Do not stack hedges ("could potentially").
- **A relative measure names what it is compared with:** "4 times slower than on the test
  machine", not "4 times slower". Say when the figure is an estimate.
- **Say how you read each source:** in full, summary only, excerpt only, or not opened. Before you
  write that a source does not say something, check the raw page. Text extraction can drop parts of
  pages.
- **Link to the exact spot**, at the end of the sentence the link supports. The link text names the
  target, so it makes sense on its own: never "here", "this", or a bare URL.
- **Absolute dates**, or no date when the reader doesn't need one: "3 December 2026" or
  "2026-12-03", not "yesterday" or "Q4". Give clock times in the reader's time zone, and name the
  zone.

## Text the user hands over

Fix typos and grammar without asking, including missing words and punctuation, and list the fixes in
one line. Reuse the user's wording in later drafts. Propose anything more as a Current / Proposed
pair (`ref-sp-agents-user-communication`), for example a change to the order or the flow. A rewrite
stops being their text.

When the user rewrites a sentence of yours, check that its measured facts and its certainty words
survived. A clearer rewrite can drop a tested fact, or turn "did carry" into "possibly". Keep the
user's structure, restore the fact, and say in one line what you restored.

## Example

```text
Before: Worked on the export issue, looked into the logs and there seem to be some problems with
the job which might be related to the recent changes, will continue tomorrow.

After: The nightly export job fails because PR #212 (retry limit for the export job) set the limit
to 0. The job logs for 1 and 2 December confirm the cause. The fix restores the limit to 3, but I have
not tested it yet. I need a review of that one-line change before 18:00 CET.
```

## Gotchas

- **Plain-English advice for native readers can hurt non-native readers.** Some changes make text
  easier for native readers only: a phrasal verb instead of a Latin word, short sentences without
  their *because*, and no *that* or articles. Each of these changes removes a cue that non-native
  readers and translators need.
- **Word and sentence counts are the weakest rules.** The popular claim that readers understand
  8-word sentences 100% of the time cannot be traced to any study. Use counts to decide what to
  check again. Use the rules on words, connectors and order to decide what to change.

## Before finishing

- Read only the first sentence. Does it give the point?
- Read without the brackets. Is every sentence still complete?
- In a summary, has every hedge, scope and attribution from the source survived?
