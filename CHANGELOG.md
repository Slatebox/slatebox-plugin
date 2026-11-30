# Changelog

All notable changes to the Slatebox plugin are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/). The version is the one in
`plugin/.claude-plugin/plugin.json`; each release is tagged `vX.Y.Z` (see
[CONTRIBUTING.md](CONTRIBUTING.md#releases)).

## [Unreleased]

### Added

- Contributor guide, security policy, support page, Code of Conduct, issue forms and a pull
  request template.
- CI on pull requests: plugin validation, the OpenAI build, a secret scan and a workflow lint.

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
[0.1.0]: https://github.com/Slatebox/slatebox-plugin/tree/5c5ff88
