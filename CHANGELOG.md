# Changelog

All notable changes to the Slatebox plugin are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/). The version is the one in
`plugin/.claude-plugin/plugin.json`; each release is tagged `vX.Y.Z` (see
[CONTRIBUTING.md](CONTRIBUTING.md#releases)).

## [Unreleased]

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
