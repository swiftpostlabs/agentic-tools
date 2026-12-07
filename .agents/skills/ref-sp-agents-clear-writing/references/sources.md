# Sources

This file lists the evidence for the rules in `SKILL.md`, for when a rule is disputed. Each rule has
one of four labels:

- **Research:** controlled studies, eye-tracking, or corpus studies support it directly.
- **Standard:** a formal standard or an official style guide states it, without testing it.
- **Convention:** practitioners or a single organization follow it.
- **Folklore:** the claim cannot be traced, or the evidence contradicts it.

"(secondary)" marks a number taken from a paper or page that cites the study, not from the study.
Sources were checked on 2026-12-03.

Where guides disagree, the skill follows international sources over national ones such as GOV.UK
or the US federal guidelines. The international sources are the European Commission, ISO,
ASD-STE100, and the global-audience guides of Microsoft and Google. The reason is that the skill's
readers write and read international English.

## Rules and their strength

| Rule | Strength | Key evidence |
| --- | --- | --- |
| Common, precise words | Research | 661 learners: between 92% and 100% known words, each 1% added about 2.3 points of comprehension; 70% comprehension needed 98–99% known words ([Schmitt et al. 2011](https://www.lextutor.ca/cover/papers/schmitt_etal_2011.pdf)) |
| No idioms | Research | Idioms made of the 2,000 most common words still lowered comprehension, and readers overestimated what they understood ([Martinez & Murphy 2011](https://www.lextutor.ca/tests/pvst/martinez_murphy_2010.pdf)) |
| Fewer phrasal verbs | Standard | Google, Microsoft; same cause as idioms, not tested directly |
| One name per thing | Standard | Microsoft, Google: synonyms lead to different translations |
| Abbreviations in full once | Standard | EU, Google, Microsoft |
| "Or" is ambiguous | Research | Adults read "or" as exclusive or inclusive depending on context ([Singh et al. 2016](https://carleton.ca/singhr/wp-content/uploads/Disjunction-Acquisition-2016-Final.pdf)); one split of 41% and 32% is reported by [Noveck](https://www.uni-frankfurt.de/49015227/noveck.pdf) (secondary) |
| *because*, *only*, *this* + noun, keep *that* | Standard | Microsoft, Google, ASD-STE100 |
| Fixed modals, no *shall* | Standard | US Office of the Federal Register; no international source found |
| Common contractions fine | Standard | Microsoft; GOV.UK bans negative ones and Red Hat bans all, neither followed here |
| Sentence length as a trigger | Standard | EU: 20 words on average; ASD-STE100: 25 for descriptive text (secondary) |
| "8-word sentences understood 100%" | Folklore | Credited to the American Press Institute; no primary study found |
| Readability scores as targets | Research against | Revisions lowered scores by about 6 grade levels with no practical gain, 1,169 Navy recruits ([Duffy & Kabance 1982](https://apps.dtic.mil/sti/pdfs/ADA114935.pdf)); the ISO 24495-1 final-draft preview rejects "mechanical measures such as readability formulas" |
| One idea per sentence | Standard | ASD-STE100, US guidelines |
| Nested and garden-path sentences | Research | 73% kept a wrong reading, 52% even with a comma ([Christianson et al. 2001](https://ferreiralab.faculty.ucdavis.edu/wp-content/uploads/sites/222/2015/05/Christianson-et-al.-2001_LingeringInterpretationsGP_Cog-Psych.pdf)) |
| Keep connectors when splitting | Research | ESL readers understood long sentences that kept their links better than short ones without ([Blau 1982](https://www.bohrium.com/paper-details/the-effect-of-syntax-on-readability-for-esl-students-in-puerto-rico/812042992331259905-10125)); causal markers helped first- and second-language readers ([Degand & Sanders 2002](https://research-portal.uu.nl/en/publications/the-impact-of-relational-markers-on-expository-text-comprehension/)) |
| Lead with the point | Research | Readers who scan read the first lines and the first words of each line; the F-pattern is the symptom of text that does not lead with its point ([Nielsen Norman Group](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)). Practitioner eye-tracking studies; mixed evidence for readers who read everything |
| Topic first in a paragraph | Research | Readers build the main idea from first sentences ([Kieras, Navy report, DTIC](https://apps.dtic.mil/sti/pdfs/ADA073773.pdf)) |
| Headings, lists, selective bold | Research | Signals improve memory for what they point at ([Lorch 1989](https://link.springer.com/doi/10.1007/BF01320135)); meta-analyses d ≈ 0.4–0.5 (secondary) |
| Parentheses | Convention | Inferred from the cost of distance between subject and verb |
| Descriptive link text | Standard | Google |
| Machine-sounding words | Convention | Corpus studies show these words grew: *delves* 28 times more frequent in 2024 abstracts ([Kobak et al. 2025](https://arxiv.org/pdf/2406.07016)). No study shows they hurt readers. |
| Word lists become outdated | Research | "Delve" fell after publicity ([Geng & Trotta 2025](https://aclanthology.org/2025.findings-acl.657)) |
| Structural AI patterns | Convention | [Wikipedia: Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing), a practitioner list; the em-dash claim is folklore |
| Readers treat *may*, *might*, *could* alike | Research | Causal claims in health news: [Adams et al. 2017](https://orca.cardiff.ac.uk/93479); caveats did not reduce news uptake ([Adams et al. 2019](https://bmcmedicine.biomedcentral.com/articles/10.1186/s12916-019-1324-7)) |
| Summaries overgeneralize | Research | Science summaries from 10 models in 2025: nearly five times as likely as human ones to overgeneralize (odds ratio 4.85); most models did so even when prompted for accuracy ([Peters & Chin-Yee 2025](https://arxiv.org/abs/2504.00025v1)) |
| Middle of a long input used less | Research | 2023 models in multi-document question answering ([Liu et al.](https://arxiv.org/abs/2307.03172)); order errors in book summaries ([Kim et al. 2024](https://arxiv.org/pdf/2404.01261)) |
| Attribution with "said" | Convention | [Reuters Handbook of Journalism](https://www.mediareform.org.uk/wp-content/uploads/2015/12/Reuters_Handbook_of_Journalism.pdf), older online edition |
| Series messages, list subjects, distinctions first, relative measures, plain word first for non-developers, rewrites keeping facts; captions, one fact in one place, checking the published copy, protecting sources | Convention | A user's corrections on a non-technical incident report and on review comments, relayed from an organization that forked this skill (2026-12) |
| Plain language suits experts | Research | Preference, not comprehension: 80% chose the plain version, rising with education ([Trudeau 2012](https://www.michbar.org/file/barjournal/article/documents/pdf4article2079.pdf)) |

## Guides

The links sit in this index, not in the text, because this file is a list of sources.

- [ISO 24495-1, final draft (FDIS) preview](https://cdn.standards.iteh.ai/samples/78907/35c071a9d3bd4608a23200b512460fba/ISO-FDIS-24495-1.pdf)
- [European Commission, How to write clearly, 2011 (third-party copy)](https://www.cef-see.org/mnt/webdata/static/fisr/2020_How%20to%20write%20clearly.pdf)
- [Microsoft, global writing tips](https://learn.microsoft.com/en-us/style-guide/global-communications/writing-tips)
- [Google, write for a global audience](https://developers.google.com/style/translation)
- [ASD-STE100 Issue 9 rules, summary by TechScribe](https://simplified-english.co.uk/rules-ste9.html)
- [US Federal Plain Language Guidelines, 2011 (state copy)](https://revenue.ky.gov/DOR%20Training%20Materials/Federal%20Plain%20Language%20Guidelines.pdf)

## Gaps

- No study compares these rules head to head for non-native readers of technical text.
- The ISO clauses on sentences and paragraphs and the official ASD-STE100 text are paywalled and
  were not read.
- The full text of Peters & Chin-Yee was not read; its numbers come from the abstract and press
  reports.
