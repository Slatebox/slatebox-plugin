---
description: Show this project's diagrams on Slatebox (sign in once, then the agent's mermaid diagrams appear on a slate you can edit)
argument-hint: "[--base-url https://your.slatebox] [--private-names]"
---

Connect this project to Slatebox for the diagram round trip. Run this in the project folder with the Bash tool:

```sh
npx --yes slatebox-mcp@latest connect --plugin --yes $ARGUMENTS
```

- It prints a sign-in link and a code. Show both to the person and ask them to approve it in their browser; the command finishes by itself once they do.
- `--plugin` means this plugin provides the hooks: the command writes only the project's local state (`.slatebox/roundtrip.json`, kept out of git).
- When it finishes, tell the person what leaves their machine, as the command printed it, and that `npx slatebox-mcp status` shows what it does and `npx slatebox-mcp disconnect` turns it off.
- If it says the server has no device sign-in, ask the person to set `SLATEBOX_API_TOKEN` to a personal access token from Profile › Developer › Access tokens (scopes slates:read, slates:write, projects:read, projects:write) in their own shell, never in the conversation, and run it again.
