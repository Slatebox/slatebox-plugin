<!--
Thanks for contributing! A few things that help this land quickly (CONTRIBUTING.md has more):
- Rebase on main rather than merging main in.
- Problems in the Slatebox app or the MCP server's tools belong in Slatebox/slatebox.
- Security fixes go through a private advisory first (SECURITY.md), not a public pull request.
-->

## What and why

<!-- What changes, for whom, and why. Link the issue: "Fixes #123". -->

## How it was tested

<!-- The checks you ran, and what you asked the assistant and what happened
     (for example with `claude --plugin-dir ./plugin`). A screenshot of the slate helps. -->

## Checklist

- [ ] `npm run validate:claude`, `claude plugin validate ./plugin --strict` and `npm run build:openai` pass.
- [ ] Skills name only tools the Slatebox MCP server offers, and keep front matter to `name` and `description`.
- [ ] The README, `SUBMISSION.md` or the `[Unreleased]` section of `CHANGELOG.md` is updated if people will notice the change.
- [ ] No keys, tokens, demo account details or personal data are included.
- [ ] Every commit is signed off (`git commit -s`) under the [Developer Certificate of Origin](https://developercertificate.org).
