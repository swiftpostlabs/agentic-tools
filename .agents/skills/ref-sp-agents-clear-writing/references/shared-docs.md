# Shared docs

These rules are for docs that other people read: explainers, meeting summaries, reports, and
company-wide updates. They add to `SKILL.md`; they do
not replace it. Reference docs (specs, runbooks, API docs) keep their own structure and use only
the attribution and source rules.

## News style for explainers and summaries

- **The first sentence gives the news.** Check it again past 25 words, and split it at 40.
- **Headings say what the section answers:** "Exports stop on 1 March", not "Timeline". In a FAQ
  or troubleshooting doc, a heading can be the reader's question.
- **Background goes last**, and only what the reader needs to act or understand.

## Attribution

- **Use "said" or "wrote", plus a date,** for people, and "states" or "says" for documents. Avoid
  words that carry a judgment: *claimed*, *admitted*, *revealed*, *failed to*.
- **Attribute views; don't state them as fact.** Label opinion as opinion, including your own.
- **Match the number.** One person is "one engineer said", not "the team" or "people".
- **On-record statements keep the speaker's name.** Questions from the audience and off-record
  remarks stay anonymous.

## Stay within the sources

- **Mark your own interpretation every time,** in the summary too: "This suggests …", "My reading
  is …".
- **When sources conflict,** give both, attributed, and say which you trust and why.
- **Say what each number covers:** who, which period, which system.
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

Ask for a blind review by a reviewer that did not write the text. Tell the reviewer what to check:
the hedges, the attribution, the labels on your interpretation, and what each number covers. Give
the reviewer the text and its sources, not your own summary of them. For the method, see
`ref-sp-agents-adversarial-review`. When no subagents are available, ask a person
to review the text.
