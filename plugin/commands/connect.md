---
description: Show this project's diagrams on Slatebox (sign in once, then the agent's mermaid diagrams appear on a slate you can edit)
argument-hint: "[--base-url https://your.slatebox] [--private-names]"
---

Connect this project to Slatebox for the diagram round trip. Run this in the project folder:

```sh
npx --yes slatebox-mcp@latest connect --plugin --yes $ARGUMENTS
```

- The command waits (up to 10 minutes) for the person to approve the sign-in, and no browser opens from your shell. So start it in the background (in Claude Code, the Bash tool with `run_in_background: true`; elsewhere, redirect its output to a file and run it with `&`), then read its output after a few seconds.
- The output has a sign-in link and a code. Show both to the person and ask them to open the link and approve it; the command finishes by itself once they do. Check its output again until it says "Connected" (or an error).
- `--plugin` means this plugin provides the hooks: the command writes only this project's round trip state, in the person's own config folder (`~/.config/slatebox/roundtrip/`), never in the repo.
- When it finishes, tell the person what leaves their machine, as the command printed it, and that `npx slatebox-mcp status` shows what it does and `npx slatebox-mcp disconnect` turns it off.
- If it says the server has no device sign-in, ask the person to set `SLATEBOX_API_TOKEN` to a personal access token from Profile › Developer › Access tokens (scopes slates:read, slates:write, projects:read, projects:write) in their own shell, never in the conversation, and run it again.
