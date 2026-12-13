# Contributing to the Slatebox plugin

Thanks for helping. This repository holds the Slatebox plugin for Claude (Claude.ai, Claude
Desktop, Cowork and Claude Code) and OpenAI (ChatGPT and Codex): skills, slash commands and the
connection to the hosted Slatebox MCP server. It is free and open source under the MIT license.

- [Code of Conduct](#code-of-conduct)
- [Where things go](#where-things-go)
- [The repository](#the-repository)
- [Development setup](#development-setup)
- [Checks](#checks)
- [Pull requests](#pull-requests)
- [How changes land](#how-changes-land)
- [Releases](#releases)
- [Licensing of contributions](#licensing-of-contributions)

## Code of Conduct

Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report
unacceptable behavior through https://slatebox.com/contact/?topic=conduct.

## Where things go

- **The plugin** (a skill picks the wrong tool, a command misbehaves, the install steps are wrong,
  the OpenAI package fails to build): an [issue here](https://github.com/Slatebox/slatebox-plugin/issues/new/choose).
- **The Slatebox app, the MCP server's tools or sign-in** (a tool returns an error, a slate looks
  wrong, OAuth fails): those live in [Slatebox/slatebox](https://github.com/Slatebox/slatebox/issues/new/choose).
- **Questions and ideas**: [Slatebox support](https://support.slatebox.com), our
  [GitHub Discussions](https://github.com/Slatebox/slatebox/discussions). See [SUPPORT.md](SUPPORT.md).
- **Security problems**: never in public. Use a
  [private report](https://github.com/Slatebox/slatebox-plugin/security/advisories/new); see
  [SECURITY.md](SECURITY.md).
- **Code and docs**: issues labeled
  [`good first issue`](https://github.com/Slatebox/slatebox-plugin/labels/good%20first%20issue) and
  [`help wanted`](https://github.com/Slatebox/slatebox-plugin/labels/help%20wanted) are good places
  to start. For a new skill or anything larger than a fix, open an issue first so we can agree on
  the shape before you spend time on it.

## The repository

| Path | What it is |
| --- | --- |
| [`plugin/`](plugin) | The Claude plugin: `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, `skills/`, `commands/` (Markdown, JSON and YAML only: no images or fonts, and no server config: the skills use the Slatebox connector) |
| [`plugin/skills/<name>/SKILL.md`](plugin/skills) | The skills, shared by Claude and OpenAI. Front matter holds only `name` and `description` |
| [`plugin/commands/`](plugin/commands) | Slash commands (Claude Code and Cowork only) |
| [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) | Makes this repository a one-plugin Claude marketplace |
| [`openai/listing.json`](openai/listing.json) | OpenAI-only listing fields, auth and review test cases |
| [`scripts/build-openai.mjs`](scripts/build-openai.mjs) | Builds and checks the OpenAI ZIP |
| [`SUBMISSION.md`](SUBMISSION.md) | Field values for the Claude and OpenAI directories |

The MCP server itself (its tools and their behavior) is part of the Slatebox app, in
[Slatebox/slatebox](https://github.com/Slatebox/slatebox) (`packages/slatebox-mcp` and the app's
`/mcp/apps` endpoint, `web/app/server/mcp/directory.mjs`). A skill can only use tools that
endpoint already offers.

## Development setup

You need Node 22 or later, Git and, for the Claude checks,
[Claude Code](https://docs.claude.com/en/docs/claude-code) (`claude`). You also need a Slatebox
account to try the skills: sign up at [app.slatebox.com](https://app.slatebox.com), or point the
local `slatebox-mcp` server at your own self-hosted Slatebox (see the README).

```sh
git clone https://github.com/Slatebox/slatebox-plugin.git
cd slatebox-plugin
npm ci
claude --plugin-dir ./plugin      # try your local copy in Claude Code
```

Run `/mcp` in Claude Code and sign in to the `slatebox` server, then ask for something the skill
you changed should handle.

## Checks

Run these before you open a pull request:

```sh
npm run check:tools                     # skills name only tools of https://app.slatebox.com/mcp/apps
npm run check:policy                    # the Claude directory's text policy for plugin/
npm run validate:claude                 # claude plugin validate . --strict (the marketplace)
claude plugin validate ./plugin --strict  # the plugin itself
npm run build:openai                    # builds dist/slatebox-<version>-openai.zip and checks it
```

`npm run build:openai:final` also fails on what blocks a directory submission (the demo video and
the demo slate id, which only maintainers can fill in), so it is not expected to pass for you.

When you change a skill:

- Write skills and commands in plain words and tool names. The Claude directory refuses web
  addresses, bare domains, install or shell commands, package manager names, variables such as
  `$ARGUMENTS`, settings or agent file names, hook names and command-line options anywhere in
  `plugin/`, the license and both manifests included (0.2.5 was refused for `homepage` and the
  server `url` alone). `plugin/` has no server config: links and the server address live in the
  repository's `README.md` and `openai/listing.json`.
  `plugin/README.md` counts too (the directory reads `plugin/` as the plugin): keep it plain prose
  and put install steps and links in the repository's `README.md`.
  Tell the agent to end with the link a tool returns instead of spelling out a link.
  `npm run check:policy` enforces this.
- Keep the front matter to `name` and `description`. The description is what the assistant reads
  to decide when to use the skill: say plainly when it applies and when it does not.
- Name only tools the Slatebox directory server (`https://app.slatebox.com/mcp/apps`) offers
  today, with their exact names. `npm run check:tools` checks this.
- End by showing the slate link, like the other skills.
- Write in US English, and say "agent" rather than "AI" where it reads naturally.
- Try it for real in Claude Code (`claude --plugin-dir ./plugin`) and say in the pull request what
  you asked and what happened.

## Sign your commits

Every commit in a pull request carries a `Signed-off-by` line with your name and the email of the
commit's author. It says you agree to the [Developer Certificate of Origin](https://developercertificate.org)
(DCO 1.1): that you wrote the change, or otherwise have the right to submit it under the project's
license. Git adds the line for you:

```sh
git commit -s -m "fix: ..."
git rebase --signoff main   # signs off commits you already made, then push with --force-with-lease
```

The `Sign-off (DCO)` check runs on each pull request. It is not a required check, but a maintainer
will ask for the sign-off before landing a change. There is no separate agreement (CLA) to sign.
Pull requests from Dependabot are exempt. This is the same rule as the
[Slatebox app repository](https://github.com/Slatebox/slatebox/blob/main/CONTRIBUTING.md#sign-your-commits).

## Pull requests

- Branch from the latest `main` and keep your branch rebased on it (no merge commits from `main`).
- Keep a pull request to one change. Small pull requests land faster.
- Fill in the template: what changes, why, and how you tested it. A screenshot of the slate a skill
  made helps.
- Update the README, `SUBMISSION.md` or the `[Unreleased]` section of [CHANGELOG.md](CHANGELOG.md)
  when people will notice the change.
- [CI](.github/workflows/ci.yml) runs the checks above, a secret scan and a workflow lint on every
  pull request. It is informational: a maintainer reads it before landing, but it is not a
  required check.

We aim to give every new issue and pull request a first reply within a week. Slatebox is
maintained by a small team; a nudge on an older pull request is welcome.

## How changes land

Maintainers land changes on `main` themselves rather than with the merge button, so `main` stays
a straight line:

1. A maintainer reviews your pull request and runs the checks above on it.
2. They rebase it onto the current `main` (squashing small fix-up commits), keep you as the author
   (or add a `Co-authored-by:` line when they changed it), scan it for secrets and push `main`.
3. If your commits land unchanged, GitHub marks the pull request as merged. Otherwise the
   maintainer closes it with a thank-you and a link to the commit that landed.

## Releases

The version lives in `plugin/.claude-plugin/plugin.json` and `package.json` (keep them equal). To
release, a maintainer:

1. Moves the `[Unreleased]` notes in [CHANGELOG.md](CHANGELOG.md) under a new `## [X.Y.Z] - date`
   heading and raises both versions to `X.Y.Z`.
2. Lands that on `main`, then tags it: `git tag -a vX.Y.Z -m "slatebox-plugin X.Y.Z"` and
   `git push origin vX.Y.Z`.
3. The [Release workflow](.github/workflows/release.yml) checks that the tag matches the
   manifests, builds the OpenAI ZIP and publishes a GitHub Release with the changelog section as
   its notes and the ZIP attached.

Claude Code and Codex users who add this repository as a marketplace follow `main`. Directory
submissions can pin a `vX.Y.Z` tag.

## Licensing of contributions

Everything in this repository is MIT ([LICENSE](LICENSE)). You contribute under the MIT license,
the same license the project uses ("inbound = outbound", as GitHub's Terms of Service, section
D.6, also provide). You keep your copyright.

**DCO sign-off, no CLA.** Your `Signed-off-by` line ([Sign your commits](#sign-your-commits))
certifies, under the Developer Certificate of Origin, that you have the right to submit the change
under these terms, the same as in the
[Slatebox app repository](https://github.com/Slatebox/slatebox/blob/main/CONTRIBUTING.md#licensing-of-contributions).
There is no separate contributor license agreement.
