---
name: tool-sp-triage-retros
description: "Triage retros in .agents/local/retro/10-new/: check each lesson against existing rules, find why a rule was broken, ask every decision in one round, land the changes, and close the retro. Use when asked to triage retros or when 10-new/ has entries waiting."
argument-hint: "Optional retro file or topic to limit triage to"
license: "MIT"
metadata:
  shareable-skills.owner-prefix: "sp"
  shareable-skills.owner: "swiftpostlabs/agentic-tools"
  shareable-skills.domain: "agents"
  shareable-skills.visibility: "public"
  shareable-skills.requires: "ref-sp-agents-retro, ref-sp-agents-user-communication"
  shareable-skills.suggests: "ref-sp-agents-skills-authoring, ref-sp-agents-hooks, ref-sp-agents-security, tool-sp-run-adversarial-review, tool-sp-commit"
---

# Triage Retros

Turns the numbered lessons in `.agents/local/retro/10-new/` into landed changes or reasoned
dismissals. The retro format, lesson shape, and close rule are in `ref-sp-agents-retro`; read it
first. Questions to the user follow `ref-sp-agents-user-communication`.

## Steps

1. **Read.** Read the retros in scope, and for each lesson the sources its CTX names (files,
   commands, the user's quoted words). Skim the other retros in both folders: the same lesson in
   several of them is strong evidence it is general.
2. **Check existing rules.** For each lesson, search the repo's AGENTS.md, skills, hooks, and
   permission settings, and mark it **covered**, **partly covered**, **missing**, or
   **conflicting** (an existing rule says the opposite). Quote the rule you found.
3. **Sort.** Start from the lesson's scope mark, then let the evidence move it:
   - session-only, or covered and followed: dismiss, with the reason.
   - covered but broken in this session: the rule exists, so adding another copy will not help.
     Find why it was missed and fix that (step 4).
   - missing or partly covered, and likely general: propose a change in the owning skill or
     instruction.
   - conflicting, or unsure: ask the user.
4. **Fix why a rule was broken.** Pick the lightest fix that would have caught it:
   - the agent never loaded the rule: a routing line in AGENTS.md or a sharper skill description;
   - it loaded but skipped it: turn the rule into a numbered step where the work happens;
   - it must never happen: a hook or a permission rule (`ref-sp-agents-hooks`,
     `ref-sp-agents-security`);
   - a one-off slip with no pattern: dismiss, saying so.
5. **Ask once.** Put every decision into one message: one numbered question per lesson that
   needs the user, each with CTX (the lesson as `<file>#<n>` plus what you found), ASK (the
   options), and SGG. Don't drip questions across turns.
6. **Implement.** Make the agreed changes with the owning skill's authoring rules
   (`ref-sp-agents-skills-authoring` for skills). Review them per the repo's policy
   (`tool-sp-run-adversarial-review` for anything beyond a small edit), then land them on the
   trunk the way the repo does: a direct commit where its policy allows it, otherwise a PR.
7. **Close.** Under each lesson write `→ promoted: <target> (<commit, PR, or task>)` or
   `→ dismissed: <reason>`. When every promoted lesson has landed on the trunk, move the retro to
   `90-closed/`, set `status`, and bump `updated`. A retro waiting on an open PR stays in
   `10-new/` with its outcome lines filled in.
8. **Report.** Tell the user, per retro, what was promoted where, what was dismissed and why,
   and what is still waiting.

## Gotchas

- A lesson that says "the agent should have known X" while X is already written down is a
  loading or attention problem, not a missing rule. Duplicating the rule makes the next
  conflict worse.
- Don't promote one data point into an "always" rule; one episode supports a hypothesis or a
  gotcha, several support a rule.
- Read the user's quoted words, not only the writer's reading of them: the reading may be
  wrong, and triage is where that gets caught.
- Old retros in `90-closed/` that promoted guidance has superseded can be pruned while you are
  there.
