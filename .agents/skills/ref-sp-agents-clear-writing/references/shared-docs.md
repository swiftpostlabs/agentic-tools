# Shared docs

These rules are for docs that other people read: explainers, meeting summaries, reports, and
company-wide updates. They add to `SKILL.md`; they do
not replace it. Reference docs (specs, runbooks, API docs) keep their own structure and use only
the attribution and source rules.

## News style for explainers and summaries

- **The first sentence gives the news.** Check it again past 25 words, and split it at 40. Leave
  out a figure that needs its scope to be read correctly: alone in the first sentence, it gives a
  wrong first impression. Give it later, with its scope.
- **Headings say what the section answers:** "Exports stop on 1 March", not "Timeline". In a FAQ
  or troubleshooting doc, a heading can be the reader's question.
- **Background goes last**, and only what the reader needs to act or understand.
- **Don't end on a next step the readers own themselves.** They don't need to be told what they
  will do.
- **Give every chart and picture a short caption** that says what it shows and what to notice.
- **Put each fact in one place.** The same fact in a table, a section and a Q&A stops matching
  after the next edit. Link to it from the other places.

## Attribution

- **Use "said" or "wrote", plus a date,** for people, and "states" or "says" for documents. Avoid
  words that carry a judgment: *claimed*, *admitted*, *revealed*, *failed to*.
- **Attribute views; don't state them as fact.** Label opinion as opinion, including your own.
- **Match the number.** One person is "one engineer said", not "the team" or "people".
- **On-record statements keep the speaker's name.** Questions from the audience and off-record
  remarks stay anonymous.

## Protect sources

- **Never let the wording reveal** who asked something, or who said something off the record.
- **Cite only meetings the doc's owner says may be cited.**
- **A source list says how much was read** ("free opening only", "summary only"), not who read
  it.
- **Label queries and results neutrally** ("run A"), not by a colleague's name.
- **Give meeting times only as precisely as the reader needs:** "around noon", not "12:01".

## Stay within the sources

- **Mark your own interpretation every time,** in the summary too: "This suggests …", "My reading
  is …".
- **When sources conflict,** give both, attributed, and say which you trust and why.
- **Say what each number covers:** who, which period, which system.
- **A source label describes what was actually read.** A primary source read through a secondary
  one is a secondary claim: cite the one you read, and say whose words it reports.
- **Give every "found no X" its search scope:** "I found no mention in the README, the docs folder,
  or the last 50 commits", not "X is not documented".
- **Check the middle and the order of events.** In studies of 2023–2024 models, the models used
  the middle of a long input less well than its start or end. Their summaries of books also got
  the order of events wrong.
- **Correct the text itself,** and say what changed in one line where the reader sees it. Do not
  add a correction block above the old text.

## Foreign-language sources

- **Quote written sources word for word** in the original, then give the translation.
- **Translate an idiom by its meaning,** not word for word.
- **Mark a translation as one:** "(translated from German)". Never put quotation marks around a
  paraphrase or an unmarked translation.

## Framing

- **Check the audience first:** who will read it, and whether anyone outside the team will.
- **Write one text for every reader.** Don't keep a separate softer version for some readers.
- **Write "we" for what the team did** ("we moved the job"). Name the person for a view or a
  statement ("Ana said").
- **Describe a bug's history without blaming a person:** what changed, what broke, and what fixed
  it.

## Review before publishing

Check the published copy, not the draft. Copying into a wiki or another tool can change single
letters in quotes and blank out links without anyone noticing.

Ask for a blind review by a reviewer that did not write the text. Tell the reviewer what to check:
the hedges, the attribution, the labels on your interpretation, and what each number covers. Give
the reviewer the text and its sources, not your own summary of them. For the method, see
`ref-sp-agents-adversarial-review`. When no subagents are available, ask a person
to review the text.
