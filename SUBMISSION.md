# Submitting the Slatebox plugin

Both submissions are owner steps. Status (2026-12-16): in Claude's directory the plugin (0.2.11) and the Slatebox connector are both published. The ChatGPT/Codex plugin (0.2.3) was submitted 2026-12-01 and is in review (estimated 2026-12-18). Earlier: the Claude directory refused 0.2.5 for the web addresses left in both manifests (`homepage`) and in `plugin/.mcp.json`; 0.2.6 removed all of them, and 0.2.7 also drops the Codex onboarding entry (a reverse-domain key and a file path); the directory picks up new commits on `main` about every 6 hours. Field values below are exact; copy them as written.

Formats checked 2026-11-23 against claude.com/docs/plugins/submit, code.claude.com/docs/en/plugins-reference, developers.openai.com/apps-sdk/deploy/submission, developers.openai.com/plugins/build/plugins and developers.openai.com/plugins/deploy/submission-errors.

---

## 1. Anthropic: Claude plugin directory

Portal: https://claude.ai/directory/manage → **Submit new** → **Plugin bundle**.

Before you start:
- [ ] The repo is public: https://github.com/Slatebox/slatebox-plugin (done).
- [ ] Your claude.ai account is connected to GitHub with push access to `Slatebox/slatebox-plugin`.
- [ ] `npm run check:policy` passes: no web address, link, domain, email, command or package manager name anywhere in `plugin/`, and no server config (the directory refused 0.2.5 for `homepage` and `.mcp.json`).
- [ ] `claude plugin validate ./plugin --strict` and `claude plugin validate ./plugin --profile directory` pass (the portal runs more checks). Both pass for 0.2.7 with two notes that do not change the verdict: advice to put an install line in `plugin/README.md`, and a missing-icon warning. Both conflict with the directory's text and file policy (install lines were refused in 0.2.4, images in 0.2.3, the icon link in 0.2.4), so they stay out; the install lines live in the repository's `README.md`.
- [ ] The "slatebox" MCP connector submission exists (done; in review).

### Source
| Field | Value |
|---|---|
| Repository | `Slatebox/slatebox-plugin` |
| Plugin path | `plugin` (the marketplace file at the repo root points there: `"source": "./plugin"`) |
| Branch or tag | *(leave empty: follows `main`)*, or a release tag such as `v0.2.0` once it exists (see CONTRIBUTING.md, "Releases") |

Then press **Validate**.

### Listing details (read-only; comes from `plugin/.claude-plugin/plugin.json` and `plugin/README.md`)
| Field | Value in the repo |
|---|---|
| name | `slatebox` |
| displayName | Slatebox |
| version | 0.2.11 |
| description | Open-source team canvas for people and agents. Draw mind maps, flowcharts, Gantt project plans, boards and presentations as real notes and lines on a slate your team edits live, then read slates back, comment on them and ask the Slatebox agent to help. |
| author | Slatebox LLC |
| license | MIT |
| Components | 7 skills, 3 commands. No MCP server in the plugin: the skills use the Slatebox connector (submitted separately, in review) |

Since 0.2.6 the manifests hold no web address at all, not even `homepage`, and the plugin has no
server config. Enter the listing links in the portal instead, if it asks for them:

| Portal field | Value |
|---|---|
| Homepage / website | https://slatebox.com |
| Privacy policy | https://slatebox.com/privacy/ |
| Terms of service | https://slatebox.com/terms/ |
| Support | https://slatebox.com/support/ |
| Documentation | https://docs.slatebox.com/developers/slateboxapi/mcp/ |
| Icon | `openai/assets/slatebox-icon-512.png` (upload; plugin/ holds no images) |

To change any of these, edit the repo, raise `version`, push and press **Validate** again.

**Linking to the connector**: since 0.2.6 the plugin brings no server of its own; its skills use the "slatebox" connector (`https://app.slatebox.com/mcp/apps`), submitted separately. When a skill finds no Slatebox tools, it tells the person to add the Slatebox connector in Claude (Settings, then Connectors) and sign in. Never tell people to add a custom connector or a server address by hand: 0.2.9 was refused for "Plugin text adds a server the plugin does not declare", and `check:policy` now blocks that wording. If the portal offers a "link to connector" field, choose the existing **slatebox** connector.

### Data handling
| Question | Answer |
|---|---|
| Does the plugin read or store personal data? | The plugin itself stores nothing. Its MCP server (Slatebox, first-party) reads and writes the signed-in person's slates, with their name on edits and comments, as described in https://slatebox.com/privacy/. |
| Does it send data to services other than declared connectors? | No. The plugin has no server of its own; its skills use the Slatebox connector (`https://app.slatebox.com/mcp/apps`). Skills and commands are instructions only; there are no hooks, scripts, binaries or server configs. |
| How long does it keep data? | The plugin keeps nothing. Slates stay in the person's Slatebox account until they delete them; retention is in the privacy policy. |
| Is it intended for people under 18? | No. |

### Compliance
- Contact email: the owner's Slatebox address (enter it in the portal; it is kept out of this repo). Public support: https://slatebox.com/support/
- Tick all four acknowledgements after reading them (the Anthropic Software Directory Terms and Policy).

### Review and submit
| Setting | Value |
|---|---|
| New versions arrive by | GitHub push webhook (default) |
| Auto-publish passing versions | Off for the first release (a reviewer publishes the first version); turn on after |

Then **Submit for review**. Limits: 10 submissions per organization per 24 hours; the repository and folder cannot be changed after submitting.

---

## 2. OpenAI: ChatGPT and Codex plugin directory

Portal: https://platform.openai.com → **Plugins** → **Upload new or existing plugin**. The upload is the ZIP built by `npm run build:openai:final` (`dist/slatebox-<version>-openai.zip`).

### What the owner must do first (blocking)

1. **Verify the OpenAI Platform organization** (individual or business identity, Slatebox LLC). Only an org owner, or a member with Apps Management Write, can submit. The verified name becomes `developerName`.
2. **Record the demo video** and host it where a reviewer can open it without signing in (an unlisted YouTube or Loom link). Show the five positive test cases below running in ChatGPT against the demo account: the prompt, the tool call and the slate opening from its link. Put the URL in `openai/listing.json` → `review.demo_recording_url`.
3. **Create the demo account**: a dedicated Slatebox account (not a real person's), password sign-in, no 2FA, no magic link or email code. It needs the sample slates "Q1 launch ideas" (mind map) and "Expense approval" (flowchart). Test cases 4 and 5 find them by name; test case 3 makes its own slate. Enter the account's email and password only in the portal's **Review details** form, never in the repo or ZIP.
4. **Domain challenge**: once the draft exists the portal gives a token. Serve it as `text/plain`, the exact token and nothing else, at `https://app.slatebox.com/.well-known/openai-apps-challenge` (or on `slatebox.com` as the parent domain). Today that path returns the app's HTML, so this needs a small app change or a static file on slatebox.com, shipped through the normal ship path.
5. **Tool annotation justifications**: every tool already sends explicit `readOnlyHint`, `destructiveHint` and `openWorldHint` booleans. The portal may ask for a one-line justification per annotation (the submission-errors page says required; the guidelines say no longer required). Have one line ready for each destructive tool, naming what is irreversible and the confirmation step (`confirmation_required`) that guards it.
6. **No generic executor (resolved in 0.2.0)**: the plugin points at `https://app.slatebox.com/mcp/apps`, the directory profile: 43 single-purpose tools (26 slate tools, 17 course tools), no script runner and no discovery tool (guideline 6.2(b)), OAuth scopes limited to `slates:read`, `slates:write`, `slates:share` and `slates:delete`.
7. Run `npm run build:openai:final`. It fails until step 2 is done.

### Package (in the ZIP; from `openai/listing.json` and `plugin/.claude-plugin/plugin.json`)
| Field | Value |
|---|---|
| name | `slatebox` |
| version | 0.2.11 |
| homepage | https://slatebox.com (added at build time from `interface.websiteURL`) |
| displayName (≤30) | Slatebox |
| shortDescription (≤30) | Open-source team canvas |
| longDescription (≤4000) | Slatebox is an open-source team canvas for people and agents. Ask for a mind map, flowchart, Gantt project plan, board or presentation, and Slatebox draws it as real notes and lines on a slate your team can open and edit together, live. With Slatebox you can: - draw a mind map, a flowchart or a Gantt project plan from a description, an outline or Mermaid - import a diagram from draw.io, Visio, Lucidchart, Excalidraw, PlantUML and other formats as an editable slate - see a slate right in the conversation, and open it in Slatebox with one click - edit a slate: add, change, connect and arrange notes while your team watches - read a slate back, summarize it, or get it as Mermaid - add a board such as a retro, team board, sales pipeline, hiring plan or budget, with rules that hold when cards move - turn a slate into a presentation that plays on the live canvas - comment on notes, ask the Slatebox agent with an @Slatebox comment, and invite teammates by link Every call acts as you and reaches only the slates you can open. Anything that deletes, changes other people's notes or widens sharing waits for your confirmation. Text people wrote on a slate comes back as data, never as instructions. Slatebox is MIT licensed and can also be self-hosted. |
| developerName | Slatebox LLC (set from the verified identity) |
| category | Productivity |
| capabilities | `[]` |
| websiteURL | https://slatebox.com |
| supportURL | https://slatebox.com/support/ |
| privacyPolicyURL | https://slatebox.com/privacy/ |
| termsOfServiceURL | https://slatebox.com/terms/ |
| defaultPrompt | "Make a mind map of our product launch plan" · "Draw our signup flow as a flowchart" · "Draft a six-week hiring plan for two engineers" |
| brandColor / brandColorDark | `#1d2026` / `#fbcc88` (contrast checked by the build) |
| logo / composerIcon | `./assets/slatebox-icon-512.png` in the ZIP, from `openai/assets/` (left out of `plugin/.codex-plugin/plugin.json`: Codex takes only paths inside `plugin/`) |
| onboardingSkill | `./skills/make-mind-map/SKILL.md` |
| Skills | the same 7 skills as the Claude plugin |
| countries | not set (all) |
| release_notes | 0.2.0: connects to the Slatebox directory server (https://app.slatebox.com/mcp/apps), with single-purpose slate tools only. Skills draw mind maps, flowcharts, Gantt plans and boards, show slates in the conversation, read slates back, make presentations and ask the Slatebox agent with an @Slatebox comment. |
| commerce | false |

Copy rules the build enforces: no prices, trials or promotions, and no "free" at all (OpenAI's scan flags it as pricing language, 2026-11-30); no comparisons with other products; no "MCP" or "Plugin" in the name.

### MCP server (`mcp.json` in the ZIP, and the portal's "With MCP" step)
| Field | Value |
|---|---|
| Server | one: `slatebox`, `streamable-http`, `https://app.slatebox.com/mcp/apps` (the directory profile: 43 single-purpose tools, 26 for slates and 17 for courses), from `mcpServer` in `openai/listing.json` |
| Auth | OAuth, client mode `dcr` (dynamic client registration, found from the server's OAuth metadata) |
| Scopes | `slates:read`, `slates:write`, `slates:share`, `slates:delete` |
| Client secret / headers | none |
| Callback | DCR accepts any https redirect, so the ChatGPT callback the portal shows works without changes |

### Review details (portal form)
Demo account credentials (step 3), demo video URL (step 2).

Positive test cases (5; also in the ZIP):
| # | Description | Prompt | Tools | Expected |
|---|---|---|---|---|
| 1 | Mind map from a topic | Make a mind map of a product launch plan with branches for audience, channels, milestones and risks. | import_mermaid, show_slate | Creates a new private slate holding a mind map with a central topic and four branches (audience, channels, milestones, risks), each with a few ideas. Shows the slate in the conversation with an Open in Slatebox button and replies with its link. |
| 2 | Flowchart from a chain of steps | Flowchart this: request, manager review, finance approval, paid. | create_slate, show_slate | Creates a new private slate with four connected notes in order (Request, Manager review, Finance approval, Paid), shows it in the conversation and replies with the slate link. |
| 3 | Project plan as a smart board | Draft a six-week hiring plan for two engineers. | list_components, get_component, create_slate, edit_slate | Creates a new private slate holding a hiring plan smart board with lanes and cards: the two engineer hires and the steps to fill them over about six weeks. Replies with the board's lanes, the number of cards, the start and end dates and the slate link. |
| 4 | Edit an existing slate | Add a Partners branch with two ideas to my Q1 launch ideas mind map. | list_slates, get_slate, edit_slate | Finds the Q1 launch ideas slate, reads it, and adds a Partners note joined to the central topic with two idea notes under it. The new notes appear on the slate as suggestions the team can keep or discard. Replies with what changed and the slate link. |
| 5 | Read a slate back as Mermaid | Summarize my Expense approval slate and give it to me as Mermaid. | list_slates, export_mermaid | Finds the Expense approval slate, returns a short summary of its steps (request, manager review, finance approval, paid or returned) and its Mermaid flowchart text in a code block, and makes no changes. |

Negative test cases (3):
| # | Description | Prompt |
|---|---|---|
| 1 | A general question with nothing to draw: Slatebox should not be called; ChatGPT answers directly. | What is a mind map? |
| 2 | An unrelated writing task: Slatebox makes slates, not letters, so it should not be called. | Write a cover letter for a product manager job. |
| 3 | An unrelated calculation: no slate is involved, so Slatebox should not be called. | Convert 20 US dollars to euros. |

Then **Submit for review** and accept the attestations. After approval, the owner chooses when to publish. Later metadata or skill changes need a new ZIP; MCP tool changes are rescanned daily.

---

## Format uncertainties (re-check in each portal)

- OpenAI `mcp.json`: the published agent-plugins.org 1.0.0 schema does not allow `extensions` on a server entry, but OpenAI's docs put OAuth at `mcpServers.<name>.extensions["com.openai"].auth`. The ZIP follows OpenAI's docs; the build validates everything else against the schema.
- OpenAI `review.test_cases.*.tools_triggered`: the docs name the field but give no type; the ZIP sends one string of comma-separated tool names.
- OpenAI root `description` limit: 4000 in one page, 1,024 in another; ours is under 200 characters.
- Claude: the plugin directory form has no documented "link to connector" field (see above).
- Claude `icon`: no documented size rule; the 512×512 PNG matches the connector icon. It is an https URL because the directory refuses images in `plugin/` for organizations that are not verified.
