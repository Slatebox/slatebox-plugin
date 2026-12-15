#!/usr/bin/env node
// Checks plugin/ against the Claude plugin directory's text policy: no commands or web addresses in
// any file of the plugin. Refusals so far: 0.2.3 (fd3f9df) on 2026-12-11, 0.2.4 (8d10631) and
// 0.2.5 (6ba9a91) on 2026-12-13. 0.2.5 was refused for the only addresses it still held: homepage
// in both plugin.json manifests and the server url in plugin/.mcp.json.
//
//   node scripts/check-directory-policy.mjs              scan plugin/ in the working tree
//   node scripts/check-directory-policy.mjs --ref <rev>  scan plugin/ as committed at <rev>
//                                                        (--ref 6ba9a91 must flag the three files
//                                                        the directory named)
//
// Since 0.2.6 there are no exemptions. No file under plugin/, the license and both manifests
// included, may hold a web address, bare domain, email address, install step, download or shell
// command, slash command, package manager name, variable, name of a settings, credential or agent
// file, hook name, Claude Code option, step that starts another agent, character code,
// address-like code or non-plain Markdown link. plugin/ holds no server config at all (.mcp.json):
// a remote server needs its address and a local one needs a command, and the directory refuses
// both. The plugin works with the Slatebox connector, which the person adds in Claude (Settings,
// then Connectors). 0.2.9 (a9d86f3) was refused on 2026-12-14 for "Plugin text adds a server the
// plugin does not declare": it told people to choose "Add custom connector" with the address on the
// Slatebox home page. Plugin text may point only to the Slatebox connector in the Claude directory,
// never to adding a server or custom connector by hand. JSON files are scanned value by value and key by key; manifests may not
// hold settings, credentials, hooks, agents or server fields. Before scanning, the script runs its
// patterns against known-bad and known-good samples, and runs the whole file scan against a
// 0.2.5-shaped plugin, so a broken pattern fails loudly instead of passing everything.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Manifest keys that load settings, credentials, hooks, agents or a server (the 0.2.3 refusal of
// .codex-plugin/plugin.json, and since 0.2.6 any server config).
const FORBIDDEN_KEYS = new Set(["hooks", "agents", "userConfig", "user_config", "settings", "credentials", "env", "headers", "outputStyles", "mcpServers", "mcp_servers", "lspServers"]);
// Server config files by their default names (0.2.5 refusal of plugin/.mcp.json).
const SERVER_CONFIG = /^\.?mcp\.json$/i;

const HOOKS = "SessionStart|SessionEnd|UserPromptSubmit|PreToolUse|PostToolUse|PostToolUseFailure|PreCompact|PostCompact|SubagentStart|SubagentStop|PermissionRequest|TaskCompleted|TeammateIdle|ConfigChange|WorktreeCreate|WorktreeRemove|InstructionsLoaded|Elicitation|ElicitationResult";

// [rule, pattern]
const RULES = [
  ["web address", /\b[a-z][a-z0-9+.-]*:\/\/[^\s)`"'>]+/gi],
  ["web address", /\bwww\.[a-z0-9-]+/gi],
  ["email address", /[\w.+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi],
  ["bare domain", /\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|io|org|net|dev|app|ai|co|us|me|team|so|sh|xyz|gg|edu|gov|cloud|site|page|link|ly|to|tv)\b(?![\w-])/gi],
  ["reverse-domain name", /\b(?:com|org|net|io|dev|ai|app)\.[a-z][a-z0-9-]+\b/gi],
  ["file path or file name", /(?:^|[\s`'"(\[])\.{1,2}\/[\w.-]|\b[\w-]+\.(?:md|markdown|json|ya?ml|txt|png|jpe?g|svg|gif|webp|zip|tgz|js|mjs|cjs|ts|sh|ps1|py|exe|dmg|pkg)\b/gim],
  ["path-like address", /(?:^|[\s`'"(])\/[a-z][\w-]*\//gim],
  ["package manager or download command", /\b(?:npm|npx|pnpm|yarn|pip3?|pipx|brew|curl|wget|apt-get|apt|uvx|bunx|homebrew|winget|choco|cargo install|go install|gem install|git clone|sudo|chmod|docker run)\b/gi],
  ["slash command", /(?:^|[\s`'"(])\/[a-z][\w-]*:[\w-]+/gim],
  ["install step", /\b(?:claude|codex)\s+(?:plugin|mcp|marketplace)\b|\/plugin\s+(?:install|marketplace)\b|\bmcp login\b/gi],
  ["variable", /\$\{[^}]*\}|\$[A-Za-z_][A-Za-z0-9_]*|\$\d\b/g],
  ["user_config option", /user_config\.|\{\{\s*[\w.]+\s*\}\}/g],
  ["settings, credential or agent file name", /(?:^|[^\w-])(?:\.?mcp\.json|\.env(?:\.\w+)?|settings(?:\.local)?\.json|credentials(?:\.json)?|hooks\.json|CLAUDE\.md|AGENTS\.md|GEMINI\.md|\.claude\/|\.codex\/|~\/)/gm],
  ["hook name", new RegExp(`\\b(?:${HOOKS})\\b|\\bStop hook\\b`, "g")],
  ["command-line option", /(?:^|[\s`'"(])--[a-zA-Z][\w-]+/gm],
  ["starts another agent", /\b(?:claude|codex|gemini)\s+(?:-p|--print|exec|run)\b|\bsub-?agents?\b|\bTask tool\b|\b(?:spawn|launch|start) (?:another|a new|a second) agent\b/gi],
  ["character code", /&#x?[0-9a-f]+;|&(?:amp|lt|gt|quot|apos|nbsp|#39);/gi],
  ["adds a server the plugin does not declare", /\bcustom connector\b|\bserver address\b|\badd (?:an? |the |your )?(?:MCP |remote |local )?server\b|\bconnector'?s? (?:url|address)\b/gi],
  ["address-like code", /\b(?:window|document|globalThis|self|parent|top)\.(?:top|location|parent|open|cookie|domain|href|opener|frames)\b|\blocation\.href\b/g],
];

// Markdown links: only a plain [text](target) with no space, angle brackets or title in the target.
// Reference-style links, autolinks and images are not plain links. (Targets that are web addresses
// are caught above anyway.)
const MD_RULES = [
  ["non-plain Markdown link", /\[[^\]]*\]\((?:[^)]*\s[^)]*|<[^)]*)\)/g],
  ["non-plain Markdown link", /^\s{0,3}\[[^\]]+\]:\s*\S+/gm],
  ["non-plain Markdown link", /<[a-z][a-z0-9+.-]*:[^>\s]+>/gi],
  ["image", /!\[[^\]]*\]\([^)]*\)/g],
  // 0.2.10 (c99d124) was refused with "Text changed in a plugin with commands": the directory refuses
  // any text change to a plugin whose files hold code blocks, so plugin/ holds none.
  ["code block", /^[ \t]*(?:```|~~~)/gm],
];

function lineOf(text, index) { return text.slice(0, index).split("\n").length; }

function scanText(text, { markdown = false } = {}) {
  const hits = [];
  for (const [rule, re] of RULES) for (const m of text.matchAll(re)) hits.push({ rule, match: m[0].trim(), index: m.index });
  if (markdown) for (const [rule, re] of MD_RULES) for (const m of text.matchAll(re)) hits.push({ rule, match: m[0].trim(), index: m.index });
  return hits;
}

// Text that names a link field or a manifest or server config file.
const NAMED = [
  ["names a link field", /\b(?:homepage|url)\b/i],
  ["names a manifest or server config file", /plugin\.json|\bmcp\.json\b|\.codex-plugin|\.claude-plugin/i],
  ["names a repository file", /\b(?:README|CHANGELOG)(?:\.md|\.txt)?\b|\bLICENSE(?:\.md|\.txt)\b/],
];

// files: [{ rel: "plugin/<path>", text }]. Returns error lines.
function scanFiles(files) {
  const errors = [];
  const report = (rel, line, rule, match) => errors.push(`${rel}:${line}: ${rule}: ${JSON.stringify(match)}`);
  for (const { rel, text } of files) {
    const base = path.basename(rel);
    if (base === ".DS_Store") continue;
    if (SERVER_CONFIG.test(base)) report(rel, 1, "server config file (plugin/ holds no server: the person adds the Slatebox connector)", base);
    const isLicense = /^LICEN[CS]E(?:\.md|\.txt)?$/.test(base) && path.dirname(rel) === "plugin";
    if (base.endsWith(".json")) {
      let data;
      try { data = JSON.parse(text); } catch (e) { report(rel, 1, "invalid JSON", e.message); continue; }
      const at = (needle) => { const i = text.indexOf(needle); return i < 0 ? 1 : lineOf(text, i); };
      const visit = (value, keyPath) => {
        if (typeof value === "string") {
          const line = at(JSON.stringify(value).slice(1, -1));
          for (const h of scanText(value)) report(rel, line, `${h.rule} in ${keyPath.join(".")}`, h.match);
          for (const [rule, re] of NAMED) { const m = value.match(re); if (m) report(rel, line, `${rule} in ${keyPath.join(".")}`, m[0]); }
        } else if (Array.isArray(value)) {
          value.forEach((v, i) => visit(v, [...keyPath, String(i)]));
        } else if (value && typeof value === "object") {
          for (const [k, v] of Object.entries(value)) {
            if (FORBIDDEN_KEYS.has(k)) report(rel, at(`"${k}"`), "settings, credentials, hooks, agents or server field", k);
            if (/^(?:homepage|repository|url|icon)$|url$/i.test(k)) report(rel, at(`"${k}"`), "link field", k);
            for (const h of scanText(k)) report(rel, at(`"${k}"`), `${h.rule} in a key`, h.match);
            visit(v, [...keyPath, k]);
          }
        }
      };
      visit(data, []);
      continue;
    }
    for (const h of scanText(text, { markdown: /\.(md|markdown)$/i.test(base) })) report(rel, lineOf(text, h.index), h.rule, h.match);
    if (!isLicense) for (const [rule, re] of NAMED) { const m = text.match(re); if (m) report(rel, lineOf(text, m.index), rule, m[0]); }
  }
  return errors;
}

// ---- self-test -----------------------------------------------------------------------------
const MUST_FLAG = [
  "Run npm install first", "npx slatebox", "pip install x", "brew install x", "curl -s x", "wget x",
  "Set $TOKEN", "use ${user_config.api_key}", "Make a map of: $ARGUMENTS", "edit .mcp.json", "see CLAUDE.md",
  "a SessionStart hook", "pass --allowedTools", "run claude -p 'go'", "start a subagent", "it&#39;s",
  "window.top.location", "open https://app.slatebox.com/canvas/x", "visit slatebox.com", "from draw.io",
  "mail tim@example.com", "the part after `/canvas/`", "[docs](some target)", "[a](<x y>)",
  "/plugin install slatebox", "codex plugin add slatebox", "type `/slatebox:mindmap`", "run /mcp:login",
  "server at app.slatebox.com", "the homepage field", "extensions[\"com.openai\"]",
  "./skills/make-mind-map/SKILL.md", "follow SKILL.md", "download slatebox.zip",
  "choose \"Add custom connector\"", "```mermaid\nflowchart TD\n```", "   ~~~\n   gantt\n   ~~~", "use the Slatebox server address shown on the home page", "add an MCP server",
];
const MUST_PASS = [
  "call `import_mermaid` with `mermaid` and a short `name`", "`@Slatebox Group these notes`",
  "B -- Yes --> C[Finance review]", "a `palette` such as `[\"#1d2026\", \"#fbcc88\"]`",
  "Request -> Manager review", "the slate's `shareId` (the last part of its link)", "Stop when done.",
  "`{\"kind\": \"add_card\", \"lane\": \"<lane name>\"}`", "dateFormat YYYY-MM-DD",
  "In Claude it also adds three commands: mindmap, flowchart and plan.", "Time: 10:30",
];
const selfErrors = [];
for (const s of MUST_FLAG) if (!scanText(s, { markdown: true }).length && !NAMED.some(([, re]) => re.test(s))) selfErrors.push(`self-test: not flagged: ${s}`);
for (const s of MUST_PASS) { const h = scanText(s, { markdown: true }); if (h.length) selfErrors.push(`self-test: wrongly flagged (${h[0].rule}): ${s}`); }

// A 0.2.5-shaped plugin: the three files the directory refused must each be flagged, and a clean
// 0.2.6-shaped plugin must pass.
const V025 = [
  { rel: "plugin/.claude-plugin/plugin.json", text: JSON.stringify({ name: "slatebox", version: "0.2.5", homepage: "https://slatebox.com", license: "MIT" }, null, 2) },
  { rel: "plugin/.codex-plugin/plugin.json", text: JSON.stringify({ name: "slatebox", version: "0.2.5", homepage: "https://slatebox.com", interface: { displayName: "Slatebox" } }, null, 2) },
  { rel: "plugin/.mcp.json", text: JSON.stringify({ mcpServers: { slatebox: { type: "http", url: "https://app.slatebox.com/mcp/apps" } } }, null, 2) },
  { rel: "plugin/README.md", text: "# Slatebox plugin\n\nSlatebox is an open-source team canvas for people and agents.\n" },
];
const v025Flagged = new Set(scanFiles(V025).map((e) => e.split(":")[0]));
for (const rel of ["plugin/.claude-plugin/plugin.json", "plugin/.codex-plugin/plugin.json", "plugin/.mcp.json"]) if (!v025Flagged.has(rel)) selfErrors.push(`self-test: 0.2.5 sample not flagged: ${rel}`);
if (v025Flagged.has("plugin/README.md")) selfErrors.push("self-test: 0.2.5 sample README wrongly flagged");
const clean = [
  { rel: "plugin/.claude-plugin/plugin.json", text: JSON.stringify({ name: "slatebox", version: "0.2.6", author: { name: "Slatebox LLC" }, license: "MIT" }, null, 2) },
  { rel: "plugin/skills/x/SKILL.md", text: "If the Slatebox tools are not available, ask the person to add the Slatebox connector from Claude's connector directory (Settings, then Connectors), then try again.\n" },
];
// The 0.2.9 refusal: setup text that adds a custom connector by hand must be flagged.
const v029 = scanFiles([{ rel: "plugin/skills/y/SKILL.md", text: "Tell the person to add the Slatebox connector in Claude (Settings, then Connectors). If it isn't listed there yet, choose \"Add custom connector\" and use the Slatebox server address shown on the Slatebox home page, then sign in (free).\n" }]);
if (!v029.length) selfErrors.push("self-test: 0.2.9 custom-connector sample not flagged");
for (const e of scanFiles(clean)) selfErrors.push(`self-test: clean sample wrongly flagged: ${e}`);
if (selfErrors.length) { for (const e of selfErrors) console.error(`error: ${e}`); process.exit(1); }

// ---- scan plugin/ (working tree, or --ref <rev>) ----------------------------------------------
const refAt = process.argv.indexOf("--ref");
const ref = refAt > 0 ? process.argv[refAt + 1] : null;
let files;
if (ref) {
  const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  files = git("ls-tree", "-r", "--name-only", ref, "--", "plugin").split("\n").filter(Boolean)
    .map((rel) => ({ rel, text: git("show", `${ref}:${rel}`) }));
} else {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  files = walk(path.join(root, "plugin")).sort().map((f) => ({ rel: path.relative(root, f), text: fs.readFileSync(f, "utf8") }));
}
const errors = scanFiles(files);
const where = ref ? `plugin/ at ${ref}` : "plugin/";
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  const named = [...new Set(errors.map((e) => e.split(":")[0]))];
  console.error(`directory policy: ${errors.length} problem(s) in ${named.length} of ${files.length} file(s) under ${where}: ${named.join(", ")}`);
  process.exit(1);
}
console.log(`self-test: ${MUST_FLAG.length} bad samples flagged, ${MUST_PASS.length} good samples passed, the 0.2.5 sample flagged in its 3 refused files`);
console.log(`ok: ${files.length} file(s) under ${where}, license and manifests included, hold no web addresses, links, domains, emails, commands, package managers, variables, settings or server files, hook names, options or character codes`);
