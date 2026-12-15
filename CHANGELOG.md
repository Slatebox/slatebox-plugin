# Changelog

All notable changes to the Slatebox plugin are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/). The version is the one in
`plugin/.claude-plugin/plugin.json`; each release is tagged `vX.Y.Z` (see
[CONTRIBUTING.md](CONTRIBUTING.md#releases)).

## [Unreleased]

## [0.2.11] - 2026-12-15

### Changed
- No code blocks anywhere in plugin/. The directory refused 0.2.10 (c99d124) with "Text changed in
  a plugin with commands": it refuses any text change to a plugin whose files hold code blocks. The
  Mermaid examples in make-flowchart, make-mind-map and plan-project are now written as plain steps
  with short inline examples, which give the same syntax.
- `check:policy` now refuses fenced and indented code blocks under plugin/.

## [0.2.10] - 2026-12-15

### Fixed
- The Claude plugin directory refused 0.2.9 (a9d86f3) with "Plugin text adds a server the plugin
  does not declare": since 0.2.8 the setup steps told people to choose "Add custom connector" and use
  the server address on the Slatebox home page. The manifest description, README, commands and
  skills are back to the 0.2.7 setup steps, which passed: add the Slatebox connector from Claude's
  connector directory (Settings, then Connectors) and sign in. The OpenAI package keeps its own
  description from 0.2.9.
- `check:policy` now flags text that adds a server or custom connector by hand, and its self-test
  checks that the 0.2.9 wording is flagged.

## [0.2.9] - 2026-12-14

### Fixed
- The OpenAI (ChatGPT and Codex) package no longer copies the Claude manifest's `description`. The
  0.2.8 description starts with "Free" and gives Claude setup steps ("in Claude", Settings, then
  Connectors), so `build:openai` failed OpenAI's listing copy rule on pricing words and the Codex
  manifest showed Claude-only steps. The ZIP's `plugin.json` and `plugin/.codex-plugin/plugin.json`
  now take `description` from `openai/listing.json`: an open-source team canvas where your agent
  draws mind maps, flowcharts, plans, boards and presentations your team edits live, and connecting
  signs you in with your Slatebox account. The Claude manifest's description is unchanged.

### Added
- `build:openai` fails when the OpenAI description holds Claude-only setup text.
- `npm test` (`scripts/test-openai-copy.test.mjs`, also run in CI): runs the OpenAI build and checks
  that the ZIP and Codex manifests take their description from `openai/listing.json` and hold no
  Claude-only text ("in Claude", "Claude's connector", Connectors) and no pricing words.

## [0.2.8] - 2026-12-14

### Changed
- Every skill, command, `plugin/README.md` and both manifests' `description` now give setup steps
  that work today. The Slatebox connector is still in review in Claude's connector directory, so
  "add it from the connector directory" was a dead end. The wording is now: add the Slatebox
  connector in Claude (Settings, then Connectors); if it isn't listed there yet, choose "Add custom
  connector" and use the Slatebox server address shown on the Slatebox home page, then sign in
  (free). The address itself stays off `plugin/` (directory policy); the slatebox.com homepage shows
  it with the same steps.
- The manifests' `description` (the directory's short description) leads with the product
  sentence: a free, open-source team canvas where Claude draws mind maps, flowcharts, plans, boards
  and presentations your team edits live.
- `scripts/check-directory-policy.mjs` checks the new setup wording as a clean sample. Its rules are
  unchanged ("homepage" as one word still reads as the link field, so the wording says "home page").

## [0.2.7] - 2026-12-13

### Removed
- The `extensions` block from `plugin/.codex-plugin/plugin.json`. It held the key `com.openai` and
  the onboarding skill's file path, and a word-matching scan can read either as a domain or a link
  (the 0.2.5 Codex manifest held both, next to `homepage`). Codex installs from GitHub now open
  without an onboarding skill; the OpenAI ZIP keeps `onboardingSkill` in its listing.

### Changed
- `scripts/check-directory-policy.mjs` also flags reverse-domain names (such as `com.openai`) and
  file paths or file names (such as `./skills/...` or `SKILL.md`) anywhere under `plugin/`, keys
  included.

## [0.2.6] - 2026-12-13

The Claude directory refused 6ba9a91 (0.2.5) for "files with commands or web addresses":
`plugin/.claude-plugin/plugin.json`, `plugin/.codex-plugin/plugin.json` and `plugin/.mcp.json`, the
only files that still held a web address (`homepage` and the server `url`). Since 0.2.6 no file
under `plugin/` holds a web address, link, domain, email, command or package manager name.

### Changed
- The plugin is now skills and commands only, and works with the Slatebox connector. Each skill
  and command says to use the Slatebox tools, and when they are missing, to tell the person to add
  the Slatebox connector from Claude's connector directory (Settings, then Connectors) and sign in.
  `plugin/README.md` says the same.
- The repository `README.md` gives the connector setup for Claude.ai, Desktop, Cowork, Claude Code
  and Codex.
- The OpenAI ZIP takes its MCP server from the new `mcpServer` field in `openai/listing.json`, and
  its `homepage` from `interface.websiteURL`, at build time. The built ZIP is unchanged apart from
  the version.
- `scripts/check-directory-policy.mjs` has no exemptions: it scans every file under `plugin/`,
  the license and manifests included, refuses any web address, any link field and any server
  config file or field, and self-tests on a 0.2.5-shaped plugin. `--ref <rev>` scans a committed
  version; `--ref 6ba9a91` flags exactly the three files the directory named.
- `scripts/check-skill-tools.mjs` checks the server address in `openai/listing.json` and fails if
  `plugin/` has a server config.

### Removed
- `plugin/.mcp.json`. A remote server needs its address and a local one needs a command, and the
  directory refuses both.
- `homepage` from both manifests. Enter the homepage, privacy, terms and support links in the
  directory portal instead (SUBMISSION.md).

## [0.2.5] - 2026-12-13

The Claude directory refused 8d10631 for web addresses and commands in
`plugin/.claude-plugin/plugin.json`, `plugin/.codex-plugin/plugin.json`, `plugin/.mcp.json` and
`plugin/README.md`. The directory reads `plugin/` as the plugin, so `plugin/README.md` is not the
exempt top-level README.

### Changed
- `plugin/README.md` is plain prose: no web addresses, install steps, slash commands or file and
  field names. Install steps, the docs links and the private security report link stay in the
  repository's `README.md`.
- `plugin/.claude-plugin/plugin.json` keeps only `name`, `displayName`, `version`, `description`,
  `author.name`, `homepage`, `license` and `keywords`. Removed: `author.url`, `icon` (the pinned
  image link read as a download), `documentationUrl`, `supportUrl`, `privacyPolicyUrl` and
  `termsOfServiceUrl`.
- `plugin/.codex-plugin/plugin.json` drops `author.url` and the interface listing URLs; the OpenAI
  ZIP keeps them from `openai/listing.json`. `scripts/build-openai.mjs` generates it that way and
  fails if the Claude manifest sets `icon`.
- `plugin/.mcp.json` is unchanged: only the server `type` and its required `url`.
- `scripts/check-directory-policy.mjs` scans `plugin/README.md` like every other file, allows a web
  address only in the top-level `homepage` of each manifest and the server `url`, refuses any other
  key in the server config, flags slash commands, and fails if any other text names the link
  fields or the manifest and server config files.

## [0.2.4] - 2026-12-11

The Claude directory refused fd3f9df: no commands or web addresses in the plugin's text outside
`plugin/README.md`, the license and manifest link fields.

### Added
- Codex plugin manifest `plugin/.codex-plugin/plugin.json` (skills, the hosted server in `.mcp.json` with OAuth, interface fields from `openai/listing.json`), generated by `node scripts/build-openai.mjs --write-codex`; the build fails when the committed file drifts.
- `.agents/plugins/marketplace.json`, so `codex plugin marketplace add Slatebox/slatebox-plugin` finds the plugin with Codex install and sign-in policy.
- `scripts/build-openai.mjs` fails when `plugin/` holds a file the Claude directory refuses: only Markdown, text, JSON, YAML and LICENSE-style files are allowed (no images, fonts, `.gitignore` or `.gitattributes`).
- `scripts/check-directory-policy.mjs` (`npm run check:policy`, run in CI): scans every file in `plugin/` except `README.md` and the license for web addresses, bare domains, email addresses, path-like addresses, package manager and download commands, install steps, variables, `user_config` options, settings, credential and agent file names, hook names, command-line options, steps that start another agent, character codes, address-like code and non-plain Markdown links. JSON is scanned by value, with link fields (`homepage`, `url`, `icon` and the listing URLs) exempt from the address rules, and manifest keys that load settings, credentials, hooks or agents are refused. The script self-tests its patterns on every run.

### Changed
- The icon moved from `plugin/assets/` to `openai/assets/`: the Claude directory refused the version for an image the plugin did not need. The Claude manifest's `icon` is now an https URL to the same PNG (pinned to commit 546efc5), the OpenAI ZIP copies `assets/` from `openai/assets/`, and the Codex manifest leaves out `logo` and `composerIcon` (Codex takes only paths inside the plugin folder, so it shows its default icon).
- Skills no longer spell out slate links or the link path: they take the slate id as the last part of the link the person gives, and end with the link the tool returned.
- Commands no longer use `$ARGUMENTS`; they work on the text the person typed after the command (Claude Code passes it along).
- The Claude and Codex manifests in `plugin/` drop `repository` (the OpenAI ZIP keeps it). The Codex manifest drops `skills` and `mcpServers`: Codex finds `skills/` and the server config at their default places. Its long description drops the bare domain from the list of import formats (the ZIP listing copy is unchanged).
- `plugin/README.md` carries the private security report link.

### Removed
- `plugin/.codexignore`: the Claude directory refuses a dotfile with no extension from organizations that are not verified, which blocked the newer version. Codex never needed it, since its manifest names only `skills/` and `.mcp.json`.
- `plugin/SECURITY.md`: it held web addresses. The repository's `SECURITY.md` is unchanged.

## [0.2.3] - 2026-11-30

### Changed
- `plan-project` builds a plan as a smart plan board first: it checks `list_components` for a fitting board (`launch-plan`, `customer-go-live`, `hiring-plan` or `now-next-later`), adds it with `edit_slate` and fills it with tasks, lengths and dependencies. It draws a Mermaid Gantt chart with `import_mermaid` only when no board fits or when the person asks for a Gantt chart or Mermaid. The `/slatebox:plan` command follows it.
- OpenAI review test case 3 is "Draft a six-week hiring plan for two engineers." (tools: `list_components`, `get_component`, `edit_slate`; expected: a hiring plan smart board with lanes and cards), and the third default prompt matches it.
- SUBMISSION.md test cases 4 and 5 and the demo account's sample slates match `openai/listing.json`.

## [0.2.2] - 2026-11-30

### Changed
- OpenAI review test cases 4 and 5 use the reviewer account's sample slates ("Q1 launch ideas", "Expense approval").

## [0.2.1] - 2026-11-30

### Changed
- OpenAI listing copy no longer says "free": the OpenAI portal flags the word as pricing language. The build now rejects it in OpenAI copy.

## [0.2.0] - 2026-11-30

### Changed

- The plugin now connects to the Slatebox directory server, `https://app.slatebox.com/mcp/apps`,
  on Claude, ChatGPT and Codex: 26 single-purpose slate tools, OAuth sign-in, and permissions
  limited to slates (read, write, share, delete). The developer server at `/mcp` stays available
  as a custom connector.
- `ask-slatebox-agent` asks the Slatebox agent with an `@Slatebox` comment on a note
  (`add_comment`) and reads its reply with `list_comments`, instead of agent tasks.
- `add-smart-board` uses `list_components`, `get_component` and `edit_slate` only (an
  `add_component` plan, then `workshop_edits` to fill the board).
- The drawing skills show the new slate in the conversation with `show_slate`, in hosts that show
  apps.
- Descriptions lead with "free, open-source team canvas for people and agents", say "agent"
  rather than "AI", and use US spelling.
- Support URL is now https://slatebox.com/support/.
- OpenAI review test cases use the directory server's tools; the OpenAI listing check allows
  "free" as a plain fact and still refuses prices, trials and promotions.

### Added

- `npm run check:tools` (`scripts/check-skill-tools.mjs`), also run in CI: fails when a skill,
  command or OpenAI test case names a tool the directory server does not serve.
- Contributor guide, security policy, support page, Code of Conduct, issue forms and a pull
  request template.
- CI on pull requests: plugin validation, the OpenAI build, a secret scan and a workflow lint.

### Removed

- Skill references to tools only the developer server serves: `ask_agent`, `list_agent_tasks`,
  `show_plan`, `tick_plan_step`, `check_board_move` and `describe`.

## [0.1.0] - 2026-11-24

First version.

### Added

- One plugin for Claude (Claude.ai, Claude Desktop, Cowork, Claude Code) and OpenAI (ChatGPT,
  Codex), connected to the hosted Slatebox MCP server with OAuth sign-in.
- Seven skills: `make-mind-map`, `make-flowchart`, `plan-project`, `add-smart-board`,
  `read-slate`, `present-slate` and `ask-slatebox-agent`.
- Three commands: `/slatebox:mindmap`, `/slatebox:flowchart` and `/slatebox:plan`.
- The OpenAI ZIP build with listing checks (`npm run build:openai`).

[Unreleased]: https://github.com/Slatebox/slatebox-plugin/commits/main
[0.2.3]: https://github.com/Slatebox/slatebox-plugin/compare/0208c8c...main
[0.2.2]: https://github.com/Slatebox/slatebox-plugin/compare/fca4206...0208c8c
[0.2.1]: https://github.com/Slatebox/slatebox-plugin/compare/70df2d8...fca4206
[0.2.0]: https://github.com/Slatebox/slatebox-plugin/compare/c50ef25...70df2d8
[0.1.0]: https://github.com/Slatebox/slatebox-plugin/tree/5c5ff88
