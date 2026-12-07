# Slatebox plugin

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/Slatebox/slatebox-plugin/actions/workflows/ci.yml/badge.svg)](https://github.com/Slatebox/slatebox-plugin/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/Slatebox/slatebox-plugin/badge)](https://scorecard.dev/viewer/?uri=github.com/Slatebox/slatebox-plugin)

[Slatebox](https://slatebox.com) is a free, open-source team canvas for people and agents. This plugin lets Claude, ChatGPT and Codex draw mind maps, flowcharts, project plans and smart boards on a slate from a chat, show slates in the conversation, read them back, turn them into presentations and ask the Slatebox agent to work on them. Every slate has a link your team can open and edit together, live.

One plugin serves both Claude (Claude.ai, Claude Desktop, Cowork and Claude Code) and OpenAI (ChatGPT and Codex). It connects to the hosted Slatebox directory server at `https://app.slatebox.com/mcp/apps`: single-purpose slate tools, OAuth sign-in, and permissions limited to your slates (read, write, share and delete). You sign in with your Slatebox account the first time a tool runs (OAuth); the plugin holds no keys.

## What it adds

**Skills** (the assistant picks them when they fit; in Claude Code you can also type them as `/slatebox:<name>`):

| Skill | What it does | Main tools |
|---|---|---|
| `make-mind-map` | A mind map from a topic or a list of ideas | `import_mermaid` |
| `make-flowchart` | Steps, a process or Mermaid code as an editable flowchart | `create_slate`, `import_mermaid` |
| `plan-project` | A project plan as a smart plan board (launch plan, customer go-live, hiring plan, roadmap) with tasks, dates and dependencies; a Gantt chart when no board fits or one is asked for | `list_components`, `get_component`, `create_slate`, `get_slate`, `edit_slate`, `import_mermaid`, `export_mermaid` |
| `add-smart-board` | A retro, pipeline, hiring plan, launch plan or other board with lanes, cards and rules | `list_components`, `get_component`, `get_slate`, `edit_slate` |
| `read-slate` | A summary, the open actions or the Mermaid text of a slate | `export_mermaid`, `get_slate`, `list_slates`, `list_comments` |
| `present-slate` | A presentation of a slate, planned by Slatebox in a style (voyage, stage, editorial, neon, sketch, blueprint, journey, calm), with the link that plays it | `create_presentation`, `style_presentation`, `get_presentation` |
| `ask-slatebox-agent` | The Slatebox agent asked to do a task on a slate in the open, with an `@Slatebox` comment on a note | `get_slate`, `add_comment`, `list_comments` |
| `draw-diagrams-in-terminal` | In a coding project connected to Slatebox, draw architecture, data flow and plans as a mermaid flowchart, mind map or Gantt block that lands on the person's slate | none (the hooks below) |

Each skill ends with the slate link; in hosts that show apps, the drawing skills also show the slate in the conversation (`show_slate`).

**Commands** (Claude Code and Cowork):

- `/slatebox:mindmap <topic or ideas>`
- `/slatebox:flowchart <steps, a process or Mermaid>`
- `/slatebox:plan <goal, length or deadline>`
- `/slatebox:connect` (Claude Code): show this project's diagrams on Slatebox (runs `npx slatebox-mcp@latest connect --plugin`)

**Hooks** (Claude Code and Codex): the diagram round trip. In a project connected with
`/slatebox:connect` (or `npx slatebox-mcp@latest connect --plugin`), the ```mermaid diagrams the
coding agent writes appear on a Slatebox slate, updated in place, and the person's next message
carries a short, quoted note of what they changed there. In any other project the hooks do
nothing. What leaves the machine: (1) the text of the ```mermaid blocks the agent writes, after
local redaction of secret-shaped text; (2) the slate name: the repo name plus the topic (only the
topic with `--private-names`); (3) at sign-in only, the computer's host name, as the device label.
Never prompts, transcripts, tool output, file contents, paths or branch names. The hook runtime
`plugin/scripts/roundtrip.mjs` is vendored from the published `slatebox-mcp` package.
Codex asks you to trust the plugin's hooks once in `/hooks`.

**MCP server**: `slatebox`, remote HTTP, `https://app.slatebox.com/mcp/apps`. Its 26 tools are listed in [`scripts/check-skill-tools.mjs`](scripts/check-skill-tools.mjs), which checks that every skill names only those tools.

Developers who also want the scripting, agent-task and settings tools can add the full developer server, `https://app.slatebox.com/mcp`, as a custom connector instead (see the [docs](https://docs.slatebox.com/developers/slateboxapi/mcp/)). The skills work with either.

You need a Slatebox account. Sign up at [app.slatebox.com](https://app.slatebox.com).

## Install

### Claude (Claude.ai, Desktop, Cowork)

- **From the directory**: open Claude's plugin directory, search for **Slatebox** and add it. *(Not yet submitted.)*
- **The connector alone**: the Slatebox connector is submitted to the Claude Connectors Directory (in review). You can add it by hand under Settings, Connectors, Add custom connector, with the URL `https://app.slatebox.com/mcp/apps`.

### Claude Code

From GitHub:

```text
/plugin marketplace add Slatebox/slatebox-plugin
/plugin install slatebox@slatebox
```

or, from a shell:

```bash
claude plugin marketplace add Slatebox/slatebox-plugin
claude plugin install slatebox@slatebox
```

Run `/mcp`, choose `plugin:slatebox:slatebox` and sign in with your Slatebox account. If you already added the Slatebox connector on Claude.ai, Claude Code uses that connection and skips the plugin's copy of the same server.

From a local copy (for development):

```bash
git clone https://github.com/Slatebox/slatebox-plugin
claude --plugin-dir ./slatebox-plugin/plugin
```

#### Local stdio server instead of the hosted one

If you prefer a local server that uses an API token (for scripts, or a self-hosted Slatebox), use the `slatebox-mcp` npm package. Create a token in Slatebox under Profile, Developer access, then:

```bash
claude mcp add slatebox-local \
  -e SLATEBOX_API_TOKEN=<your token> \
  -e SLATEBOX_BASE_URL=https://app.slatebox.com \
  -- npx -y slatebox-mcp
```

`SLATEBOX_BASE_URL` is optional; set it to your own server's address for a self-hosted Slatebox. The skills work with either server, because the local server offers the same tool names. If you use the local server, you can disable the plugin's hosted `slatebox` server in `/mcp` so the tools are not listed twice.

### Codex and ChatGPT

- **From the directory**: open the plugin directory in ChatGPT or Codex, search for **Slatebox** and add it. *(Not yet submitted.)*
- **Codex, from GitHub**: Codex reads this repo's marketplace file (`.agents/plugins/marketplace.json`) directly:

  ```bash
  codex plugin marketplace add Slatebox/slatebox-plugin
  codex plugin add slatebox@slatebox
  codex mcp login slatebox
  ```

  The last command signs you in to Slatebox. `codex mcp list` then shows `slatebox` as logged in.
- **Codex, the server alone**: add the hosted server to `~/.codex/config.toml`:

  ```toml
  [mcp_servers.slatebox]
  url = "https://app.slatebox.com/mcp/apps"
  ```

  then run `codex mcp login slatebox` to sign in.
- **Codex, local stdio server**: with an API token (Profile, Developer access) or a self-hosted Slatebox:

  ```bash
  codex mcp add slatebox-local \
    --env SLATEBOX_API_TOKEN=<your token> \
    --env SLATEBOX_BASE_URL=https://app.slatebox.com \
    -- npx -y slatebox-mcp
  ```

## Repository layout

```text
.claude-plugin/marketplace.json     makes this repo a one-plugin Claude marketplace (source: ./plugin)
.agents/plugins/marketplace.json    the same one-plugin marketplace for Codex
plugin/.claude-plugin/plugin.json   Claude plugin manifest (shared name, version, description)
plugin/.codex-plugin/plugin.json    Codex plugin manifest, generated by scripts/build-openai.mjs --write-codex
plugin/.mcp.json                    the hosted MCP server, for Claude and Codex
plugin/skills/<name>/SKILL.md       the skills, shared by Claude and OpenAI
plugin/commands/*.md                the slash commands (Claude only)
plugin/hooks/hooks.json             the diagram round trip hooks for Claude Code (exec form)
plugin/hooks/codex-hooks.json       the same hooks for Codex (one shell command each)
plugin/scripts/roundtrip.mjs        the hook runtime, vendored from slatebox-mcp (scripts/sync-roundtrip.mjs)
plugin/assets/slatebox-icon-512.png the icon
openai/listing.json                 OpenAI-only listing fields, auth and review test cases
scripts/build-openai.mjs            builds and checks the OpenAI ZIP
scripts/check-skill-tools.mjs       checks that skills name only tools of /mcp/apps
scripts/sync-roundtrip.mjs          vendors or checks plugin/scripts/roundtrip.mjs against a published slatebox-mcp
SUBMISSION.md                       exact field values for both directories
CHANGELOG.md                        what changed in each version
```

Skills are written once. Their front matter holds only `name` and `description`, the subset both platforms accept.

## Build and check

```bash
npm ci
npm run check:tools            # skills name only tools of /mcp/apps
npm run validate:claude        # claude plugin validate . --strict (the marketplace)
claude plugin validate ./plugin --strict
npm run build:openai           # writes dist/slatebox-<version>-openai.zip
npm run build:openai:final     # also fails on anything that blocks submission
node scripts/sync-roundtrip.mjs --npm X.Y.Z --check   # the hook runtime matches slatebox-mcp X.Y.Z
```

The OpenAI ZIP uses the portable Agent Plugins layout: `plugin.json` (with OpenAI fields under `extensions["com.openai"]`), `mcp.json`, `skills/` and `assets/`. The build checks field lengths, the category, URLs, icon size, brand-color contrast, test cases, listing-copy rules and the agent-plugins.org 1.0.0 JSON schemas.

Releases are tagged `vX.Y.Z`; the steps are in [CONTRIBUTING.md](CONTRIBUTING.md#releases) and the changes in [CHANGELOG.md](CHANGELOG.md).

## Contributing

Bug reports, fixes and new skills are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) covers the setup, the checks and how pull requests land. Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

Please report security problems privately, through a [private report](https://github.com/Slatebox/slatebox-plugin/security/advisories/new). See [SECURITY.md](SECURITY.md).

## Support

- Support: [slatebox.com/support](https://slatebox.com/support/)
- Questions and ideas: [Slatebox support](https://support.slatebox.com), our [GitHub Discussions](https://github.com/Slatebox/slatebox/discussions). See [SUPPORT.md](SUPPORT.md).
- Plugin bugs: [issues here](https://github.com/Slatebox/slatebox-plugin/issues/new/choose). App or MCP server bugs: [Slatebox/slatebox](https://github.com/Slatebox/slatebox/issues/new/choose).
- Private contact: [slatebox.com/contact](https://slatebox.com/contact/)
- Docs: [docs.slatebox.com](https://docs.slatebox.com/developers/slateboxapi/mcp/)
- Privacy: [slatebox.com/privacy](https://slatebox.com/privacy/) · Terms: [slatebox.com/terms](https://slatebox.com/terms/)

## License

MIT. See [LICENSE](LICENSE).
