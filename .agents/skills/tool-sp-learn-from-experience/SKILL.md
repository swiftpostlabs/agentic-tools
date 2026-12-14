---
name: tool-sp-learn-from-experience
description: "Learn from a finished task in one pass: write this session's retro, then triage it here or in a subagent, and report what changed. Use when finishing a substantial task, or when the user asks for a retro or to learn from the session."
argument-hint: "Optional: 'here' or 'subagent' for where triage runs"
license: "MIT"
metadata:
  shareable-skills.owner-prefix: "sp"
  shareable-skills.owner: "swiftpostlabs/agentic-tools"
  shareable-skills.domain: "agents"
  shareable-skills.visibility: "public"
  shareable-skills.requires: "ref-sp-agents-retro, tool-sp-triage-retros"
---

# Learn From Experience

Writes a retro for the current session with `ref-sp-agents-retro`, then triages it with
`tool-sp-triage-retros`, so a lesson goes from noticed to landed in one pass.

## Steps

1. **Decide whether to write one.** If the task was trivial and nothing was learned (no
   correction from the user, no surprise, no workaround), say so in one line and stop.
2. **Ask one setup question** (skip it if the user already said): triage here, or in a
   subagent. SGG: a subagent when the session is long or near its context limit, since triage
   reads many files; here when the session is short.
3. **Write the retro yourself.** Always in this session, never in a subagent: only this
   session saw the episode and the user's exact words. Follow `ref-sp-agents-retro`, with
   numbered lessons, scope marks, and the user's feedback quoted word for word.
4. **Triage.** Run `tool-sp-triage-retros` on this retro. If in a subagent, hand it the retro's
   path and nothing else: the retro must stand alone, and a subagent given your conclusions
   tends to confirm them. The subagent runs triage steps 1 to 5 and returns its questions
   instead of answering them. Put them to the user, then send the answers back to the same
   subagent (by its ID) so it implements, lands, and closes; if it can't be reached, do steps 6
   to 8 here.
5. **Report.** Relay the triage report: what was promoted where (with commit or PR), what was
   dismissed and why, and what is waiting.

## Gotchas

- A subagent's report is not shown to the user; relay it.
- If the user declines the setup question or the triage, the retro stays in `10-new/` for a
  later `tool-sp-triage-retros` run. Writing it is still worth it.
