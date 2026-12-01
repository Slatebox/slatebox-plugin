# Security policy

## Reporting a vulnerability

Please report security problems privately. Do not open a public issue, discussion or pull request
for them.

- **Preferred:** a private report through GitHub:
  [Report a vulnerability](https://github.com/Slatebox/slatebox-plugin/security/advisories/new).
  Only the maintainers see it, and we can work on the fix with you in a private fork.
- **Or:** the contact form at https://slatebox.com/contact, starting the message with "Security".

Say what you found, how to reproduce it, and what it lets someone do.

## Scope

This repository covers the plugin: its skills, commands, manifests, the MCP server entry it
installs (`https://app.slatebox.com/mcp/apps`) and the OpenAI build script. A skill that leads an
assistant to act beyond what the person asked, or to send slate content somewhere other than the
declared server, is in scope.

Problems in the Slatebox app, the hosted MCP server, its OAuth sign-in, the `slatebox-mcp` package
or the API belong to [Slatebox/slatebox](https://github.com/Slatebox/slatebox/security/advisories/new).
If you are not sure where a problem lives, report it here; we will move it.

## What happens next

- We aim to acknowledge a report within 3 business days and to tell you within 10 business days
  whether we can reproduce it and how we plan to fix it.
- We keep you posted while we fix it, and agree on a disclosure date with you. We ask for up to 90
  days before details are made public.
- Fixes ship as a new release. We publish a GitHub security advisory, request a CVE where one
  applies, and credit you unless you would rather we didn't.

## Supported versions

Security fixes go into `main` and the newest release. Plugin installs from this repository's
marketplace follow `main`; refresh the marketplace to get them (`/plugin marketplace update
slatebox` in Claude Code, `codex plugin marketplace upgrade` in Codex). Older releases are not supported.

## Testing rules

Only test against your own Slatebox account and slates, or a Slatebox you run yourself. Do not
read or change other people's data, and do not degrade the service for others (no
denial-of-service tests, no spam, no social engineering of staff or users). Research done in good
faith within these rules is welcome, and we will not pursue it.
