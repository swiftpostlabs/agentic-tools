---
name: tool-sp-recover-sessions
description: "Recover Claude Code sessions after a reboot, across every profile (account) and WSL: restore their names, resume lost ones with Remote Control in the main folder, and say which sidebar group each goes in. Use when sessions vanished, came back renamed or duplicated, a profile needs to sign in again, or a screenshot of session names needs matching."
argument-hint: "Optional: a screenshot of the session names or sidebar groups"
license: MIT
metadata:
  shareable-skills.owner-prefix: "sp"
  shareable-skills.owner: "swiftpostlabs/agentic-tools"
  shareable-skills.domain: "agents"
  shareable-skills.visibility: "organization"
---

# Recover Sessions

Give each session on this machine back its name, resume the dead ones, and print a table of
renames and group moves. Ask before resuming, renaming, copying, or archiving anything.

## Steps

1. Run `node <this skill's folder>/scripts/find-sessions.mts`. It covers every Claude Code profile
   (`~/.claude` and each `~/.claude-<name>`); `--profile <name>` limits it to one, `--days 7`
   looks further back, and `--json` adds the resume command and each session's last reply. **Proper name** is the name
   to restore, written exactly as the user set it, typos included. **Shown now** is the current
   name. `Live: yes` means it runs, and **Mode** says how: `rc` (spawned by a Remote Control
   host), `remote-control` (resumed with that flag), `bg` (a `--bg` background session, which
   runs in a git worktree), `desktop`, or `terminal`. The last table lists the running Remote
   Control hosts with their spawn mode and session count. `older-copy` means a newer or live session has the same name
   in the same folder and profile, so never resume it. If the script exits with an error, stop and report it.
2. Match each name the user gives to a row by **Shown now**, then **Proper name**, in the profile
   its `[<account>]` tag names. A similar name in another profile is a different session: report
   "not found" and ask, never substitute it. If nothing matches, find the session by content:
   `grep -l 'phrase' ~/.claude*/projects/*/*.jsonl` (the file name is the session id). For a
   claude.ai link, the local id is the `session_id` in that session's `init` events
   (`list_events` with `kinds: ["system"]`). Check the start date matches before acting. When
   several rows match, use the `Copy: keep` one. If the proper name is `—`, ask the user.
3. Not found on this machine? On Windows, search WSL too: `wsl -l -q`, then
   `wsl -d <distro> -- bash -c 'ls ~/.claude*/projects/*/<id>*'`. When found, ask the user:
   resume it inside that distro (needs the account's login there), or copy `<id>.jsonl` and
   `<id>/` into the Windows profile's `projects/C--Users-...` folder and resume it there.
   Otherwise ask which machine it ran on.
4. Bring sessions back as proper sessions: in the main folder, with Remote Control, never with
   `--bg` (it forces a git worktree), and with no visible window (closing one kills the
   session). Ask first, then go in this order:
   1. **One Remote Control host per folder in use**, unless the hosts table already shows one
      for that folder and profile: `<command> rc --spawn=same-dir --name '<project>[<account>/<machine>]'`.
      Without `--spawn`, the first run asks for a spawn mode, which a hidden host waits on
      forever. A host reattaches the sessions it ran before, so run the script again once the
      hosts are up. Each host also opens one fresh, empty session: that is normal, don't
      resume or rename it.
   2. **Resume the rows still `Live: no` with `Copy: keep`**, using the row's `resume` command
      copied exactly: never retype the session id.
   3. **Convert `Mode: bg` rows**: stop each with `<command> stop <id>`, then resume it as in 2.
      It continues in place, under the same id and claude.ai session.

   Each command uses the profile's own command (`claude-work`), a shell alias or function, so
   launch it detached, from a clean environment that does not inherit this session's variables:
   - Linux: `env -i HOME="$HOME" USER="$USER" PATH="$PATH" XDG_RUNTIME_DIR="/run/user/$(id -u)" SSH_AUTH_SOCK="$SSH_AUTH_SOCK" screen -dmS <name> bash -ic 'cd <folder> && <command> ...'`.
     Keep `XDG_RUNTIME_DIR` and `SSH_AUTH_SOCK`: without the agent socket, the sessions can't use
     SSH keys that have a passphrase. If this shell has no `SSH_AUTH_SOCK` (it was not started
     from the desktop), pass the desktop session's agent socket instead, such as GNOME's
     `/run/user/<uid>/gcr/ssh`.
   - Windows, on that machine: `Start-Process pwsh -WindowStyle Hidden -ArgumentList '-Command',"Remove-Item Env:CLAUDE_CONFIG_DIR,Env:CLAUDECODE,Env:CLAUDE_CODE_ENTRYPOINT -ErrorAction SilentlyContinue; Set-Location '<folder>'; <command> ..."`
     (the functions live in `$PROFILE`, so don't pass `-NoProfile`).
   - Windows over SSH, which ends its child processes: copy `scripts/start-hidden.ps1` over with
     `scp` and run it with `powershell -NoProfile -ExecutionPolicy Bypass -File`. It runs the
     command in the desktop session with no window, through a one-off scheduled task that it
     deletes once the process runs. The SSH shell is usually `cmd`, which mangles inline
     PowerShell (`$env:` vars, nested quotes): keep each SSH command cmd-safe, use `%TEMP%`
     instead of `$env:TEMP`, and put anything longer in a script.
   - Never redirect a resumed session's output: without a console, `--resume` runs
     non-interactively and exits with "No deferred tool marker found". To see why a session
     fails to start, add `--debug-file <path>` instead, and read only the lines you need.
   - Restarting a host that runs (to give it a new environment, such as the SSH agent socket)
     ends its sessions. Wait until each has ended its turn and been quiet for a minute, restart
     the host, then resume them: a resume keeps the claude.ai id and title. On Linux, a
     `systemd-run --user` unit that does this needs `-p KillMode=process` (or stopping the unit
     kills the screens it started) and `--setenv=PATH="$PATH"`.

   Then run the script again. A host showing `0 (none)` sessions is stuck on a prompt
   if it just started, or ready with no session after its first one ended or failed (its screen
   or window says which): restart it either way. A host in a folder the profile has not trusted exits with
   "Workspace not trusted", and trust is per profile. Either the user runs the profile's command
   once in that folder and accepts the prompt, or, only when the user says they trust that
   folder, you set `projects["<folder, with forward slashes>"].hasTrustDialogAccepted` to `true`
   in that profile's `.claude.json`. Back the file up first, change only that key, and never
   print the file: it holds account details. A trusted folder can still stop a hidden session at
   "Allow external CLAUDE.md file imports?" when a CLAUDE.md imports a file outside the folder
   (such as a global `@~/.config/agents/AGENTS.md`). The sign: the process stays alive at near-zero
   CPU and never writes its `sessions/<pid>.json`. Stop it, set
   `hasClaudeMdExternalIncludesApproved` and `hasClaudeMdExternalIncludesWarningShown` to `true`
   for that folder in the same way and on the same say-so, then start it again. If `resume` is
   empty, ask the user which folder the session ran in. If a profile needs to sign in again
   ("needs to sign in again" on claude.ai, or a session or host that exits asking for `/login`),
   read `./references/sign-in.md` before going on.
5. Rename on claude.ai with the `set_session_title` tool, if you have it, passing the row's
   **claude.ai id**. Without the tool, or when the id is `—`, list the rename for the user.
6. Pick each session's group from the user's screenshot of their groups. `State: done` means
   done; other states are not groups (`blocked` only means idle). Otherwise judge by the last reply: not started → todo, work under way → in progress, a
   tangent → side quest, waiting on something outside the session → blocked. Write the group's
   exact name (`25-in-progress`, not "in progress") and mark it `(guess)`.
7. Print the table. The user drags each session into its group in the app.

```text
| Shown now | Rename to | Move to group | Session |
| --- | --- | --- | --- |
| laptop fan thermal diagnosis | agentic: Laptop fan noise diagnosis | 95-blocked (guess) | 43f553a4 |
```

## Gotchas

- A background session that fails keeps its short id. Resuming that id with new flags while it
  is still listed can start a copy under a new id (with the full conversation), and
  `claude agents` has no way to remove the stale entry. Stop it with `claude stop <id>` first:
  the resume then continues in place, under the same id and claude.ai session (seen
  2026-12-02). Stop any copy the same way.
- Whether a resume keeps the claude.ai session shows in the transcript. With a
  `{"type":"bridge-session","bridgeSessionId":"cse_<X>"}` record, the resume reattaches to
  `session_<X>`: same link, title and group, nothing to archive. Without one, it opens a new
  claude.ai session and leaves the old one "disconnected"; archive the old one, in the app, only
  once the new one is `connected`. Two entries with one name usually means the user is looking at
  the dead one. Seen in five resumes in December 2026; why some transcripts lack the record is
  unknown. A stopped `bg` session also continues in place (above).
- Names ending in "(recoer)", "(rcoer)", or similar are separate continuations, not duplicates.
- Groups live only in the Claude Desktop app, and a resumed session starts outside them. Don't
  look for them in `~/.config/Claude`: that folder holds sign-in state.
