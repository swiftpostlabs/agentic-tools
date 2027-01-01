# Signing a profile in again

A profile whose sign-in expired stops its sessions and hosts. claude.ai then shows "Claude Code
on <machine> needs to sign in again". The user may be away from that machine, so you run the login
there and the user completes it in their own browser. Start only when the user asks.

1. Start the login with its input fed from a file, so the code can reach it later. Run this in
   the background, from Git Bash on Windows or bash on Linux:

   ```bash
   : > <tmp>/code.txt
   tail -f <tmp>/code.txt | env -u CLAUDECODE -u CLAUDE_CODE_ENTRYPOINT \
     CLAUDE_CONFIG_DIR="$HOME/.claude-<name>" claude auth login > <tmp>/login.log 2>&1
   ```

   For the default profile, leave out `CLAUDE_CONFIG_DIR`. Use a session-private temporary
   folder, such as a scratchpad, not the repo.
2. Wait until `login.log` shows the `https://claude.ai/oauth/authorize?...` link. Send it to the
   user, and ask them to sign in with that profile's account and paste the code they get back.
   The browser tab the login opens on the machine can be ignored.
3. Append the code with a newline (`printf '%s\n' '<code>' >> <tmp>/code.txt`), and wait for
   `Login successful.` in the log.
4. Clean up: append one more newline so `tail` exits, stop it if it hangs, and delete
   `code.txt`. Then check with `claude auth status` (same environment), printing only
   `loggedIn`, `authMethod` and `subscriptionType`. The rest holds the account's email, and so can
   `orgName`: a personal account's organisation is named after its email.
5. Running sessions and hosts of that profile pick up the new sign-in. Tell the user to press
   "Try again" on the claude.ai notice, and restart any session that still asks.

## Gotchas

- The login waits for the code on standard input. Started with `Start-Process` or any other way
  without a writable input, it can't receive the code: you can only kill it.
- A PowerShell runner that reads the login's output through .NET event handlers
  (`add_OutputDataReceived`) crashed and left the login orphaned (seen 2026-12-21). The `tail -f`
  pipe above works.
- Each start of the login makes a new link that pairs with its own code. After a restart, send the
  new link: a code from an older link fails.
- The code is a one-time credential. Don't repeat it in messages to other sessions, and delete
  the file once the login succeeds.
