---
name: ref-sp-agents-skills-management
description: "This repo's agentic-tools skills CLI (list, link, sync, update, unlink) and the skills section of .agents/config.json that consuming repos use. Use when changing the CLI or debugging why a skill won't link or sync."
metadata:
  shareable-skills.owner-prefix: "sp"
  shareable-skills.owner: "swiftpostlabs/agentic-tools"
  shareable-skills.domain: "agents"
  shareable-skills.visibility: "repo-local"
  shareable-skills.reason: "This reference documents the repository-specific agentic-tools package, skills-management CLI surface, and sync conventions implemented in this repo."
---

# Swiftpost Skills Management

The `agentic-tools skills` CLI that links shared skills into other repos. Which skills may travel is
the sharing spec (`ref-sp-agents-shareable-skills`); writing skills is
`ref-sp-agents-skills-authoring`.

It lives in the `skills` feature of the `agentic-tools` CLI (TypeScript). Find it by feature name.
Run it as `uv run agentic-tools skills ...` in a Python repo (through the shim) or
`yarn agentic-tools skills ...` in a Node repo; there are no standalone bins. The global destination
is `~/.agents/skills`.

## Commands

- **`list`**: the skills a source exposes, with scope, visibility, dependencies, and reason.
  Source defaults to the current directory; `--from` takes a repo root or a `.agents/skills` path.
- **`link`**: links chosen skills into a repo or, with `--global`, into `~/.agents/skills`.
  Pulls in `requires` dependencies recursively.
- **`sync`**: links every skill a config declares. Config defaults to
  `<destination>/.agents/config.json` (its `skills` section), falling back to
  `.agents/skills.json`; `--global` requires `--config`. It reports missing names per source before
  changing anything, removes dead links in the destination first, and rejects a skill name declared
  by two sources. A skill only pulled in through `requires` comes from the source that declares it,
  else from the configured source the existing link points to, else from the first source that has it. Git sources are pinned and exported first (below). `--locked` fails instead of
  changing the lock, for CI.
- **`update [sources...]`**: fetches git sources again (all, or those named by their `from`),
  pins each ref to its current commit, and relinks, as `sync` does.
- **`unlink`**: removes linked skills from a repo or, with `--global`, from `~/.agents/skills`,
  checking they point at the expected source so an unrelated
  directory is never removed. It leaves the config alone, so the next `sync` links the skill again;
  to drop a synced skill for good, remove it from the config and run `sync`.

`link`, `sync`, and `unlink` take `--dry-run`; `link` and `sync` take `--force` to replace a link
that points elsewhere.

Use `link` for one-off picks and `sync` for a repo that declares its shared skills. Wire `sync` as a
task in the repo's runner (a Poe task or a `package.json` script, `"sync:skills": "agentic-tools skills
sync"`) rather than a wrapper script.

## What may be linked

Only skills with `visibility` `public` or `organization`. `repo-local` skills, skills without
sharing metadata, and skills whose `requires` include a non-shareable or unknown skill are refused.
Missing metadata points the user to `tool-sp-make-skill-shareable`.

## Sync config

```json
{
  "skills": {
    "sources": [
      {
        "from": "github:swiftpostlabs/agentic-tools",
        "ref": "main",
        "skills": ["ref-sp-agents-skills-authoring", "ref-sp-dev-projects-architecture"]
      }
    ]
  }
}
```

`from` is a filesystem path (relative paths resolve from the target repo root; in a linked git
worktree, a relative path out of the repo, to a sibling folder for example, resolves from the
main checkout), `package:<name>`, `git:<url>`, or `github:<owner>/<repo>`. A package source resolves to `node_modules/<name>` in the
config's repo or a parent, then to the running `agentic-tools` package itself, which is how a
Python repo finds the skills bundled in the shim. Prefer a git source (`github:` or `git:`): the
consumer needs the agentic-tools CLI and `git`, but never installs the source as a dependency; the
committed lock pins an exact commit; and skill scripts run from the export, where Node strips their
TypeScript (it refuses to under `node_modules`). A private source needs git to be authenticated on
each machine and in CI. The examples follow `main`, so `update` moves to its tip; set `ref` to a tag
for slower, deliberate updates. Use `package:` only when the repo already
installs the source as a dependency and must stay on that revision, and a relative path only for
developing two repos side by side. Full contract: `./references/config-shape.md`.

## Git sources

- A git source takes an optional `ref` (tag, branch, or commit; the remote's default branch when
  absent). `sync` pins it to a full commit in `.agents/agentic-tools.lock` (another config: in
  `<its file name>.lock`); commit that file. Before exporting a pin, it checks the ref reaches it.
- Bare clones are a shared cache in `$AGENTIC_TOOLS_HOME/git/db/<host>/<owner>/<repo>.git`
  (default `~/.agents/agentic-tools`). Each repo gets an export of the pinned commit in
  `.agents/local/sources/<host>-<owner>-<repo>@<12-character commit>/`, and the skills link there.
- A fresh clone or CI has no export until `sync` runs; `sync --locked` recreates it from the lock
  without changing the lock. A pinned source with its export present needs no network.
- `git` runs as installed, with its own credentials; prompts are off, so a private repo fails at
  once until the user authenticates git.

## Gotchas

- **`package:<name>` reads the installed copy** at the revision the consumer's lockfile pins, never
  a local checkout next to it. A skill that exists only in unpushed or newer commits shows up as
  missing. Fix in order: push the source, re-pin in the consumer, reinstall, sync. Skipping the
  re-pin reproduces the error.
- A renamed skill fails like a missing one, so a rename is a breaking change for every consumer
  that hasn't re-pinned.
- On Windows, if a directory symlink fails for lack of symlink privileges, the CLI creates a
  directory junction instead; both count as supported links.

## Before finishing

- `yarn cli skills list` parses the metadata.
- `yarn cli skills sync --dry-run --to <repo>` before a real sync when debugging; a dry run
  makes no network call.
- The feature's tests pass when source resolution, dependencies, or link handling changed, and the
  README examples still match. The implementation and its tests are the authority on exact
  behaviour; check them when this summary isn't enough.
