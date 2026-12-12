#!/usr/bin/env node
// Checks plugin/ against the Claude plugin directory's text policy, the one that refused 0.2.3
// (fd3f9df) on 2026-12-11: no commands or web addresses in the plugin's text.
//
//   node scripts/check-directory-policy.mjs
//
// The directory reads the plugin/ folder. Install steps, download and shell commands, package
// manager names, variables, names of settings, credential or agent files, hook names, Claude Code
// options, steps that start another agent, character codes, address-like code, non-plain Markdown
// links, web addresses, bare domains and email addresses may appear only in:
//   - plugin/README.md, a changelog and the license (ALLOWED_FILES), and
//   - link fields of the JSON manifests (LINK_FIELDS), such as homepage or url.
// Every other file in plugin/ is scanned, JSON included (string values and keys). Before scanning,
// the script runs its own patterns against known-bad and known-good samples, so a broken pattern
// fails loudly instead of passing everything.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pluginDir = path.join(root, "plugin");

const ALLOWED_FILES = new Set(["README.md", "CHANGELOG.md", "LICENSE", "LICENSE.md", "LICENSE.txt"]);
// JSON keys whose string values may be web addresses (listing and link fields the directory reads).
const LINK_FIELDS = new Set([
  "homepage", "url", "icon", "documentationUrl", "supportUrl", "privacyPolicyUrl", "termsOfServiceUrl",
  "websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL",
]);
// Manifest keys that load settings, credentials, hooks or agents (the 0.2.3 refusal of
// .codex-plugin/plugin.json). The server config file is found by its default name instead.
const FORBIDDEN_KEYS = new Set(["hooks", "agents", "userConfig", "user_config", "settings", "credentials", "env", "headers", "outputStyles"]);

const HOOKS = "SessionStart|SessionEnd|UserPromptSubmit|PreToolUse|PostToolUse|PostToolUseFailure|PreCompact|PostCompact|SubagentStart|SubagentStop|PermissionRequest|TaskCompleted|TeammateIdle|ConfigChange|WorktreeCreate|WorktreeRemove|InstructionsLoaded|Elicitation|ElicitationResult";

// [rule, pattern, appliesInLinkFields]
const RULES = [
  ["web address", /\b[a-z][a-z0-9+.-]*:\/\/[^\s)`"'>]+/gi, false],
  ["web address", /\bwww\.[a-z0-9-]+/gi, false],
  ["email address", /[\w.+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi, false],
  ["bare domain", /\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|io|org|net|dev|app|ai|co|us|me|team|so|sh|xyz|gg|edu|gov|cloud|site|page|link|ly|to|tv)\b(?![\w-])/gi, false],
  ["path-like address", /(?:^|[\s`'"(])\/[a-z][\w-]*\//gim, true],
  ["package manager or download command", /\b(?:npm|npx|pnpm|yarn|pip3?|pipx|brew|curl|wget|apt-get|apt|uvx|bunx|homebrew|winget|choco|cargo install|go install|gem install|git clone|sudo|chmod|docker run)\b/gi, true],
  ["install step", /\b(?:claude|codex)\s+(?:plugin|mcp|marketplace)\b|\/plugin\s+(?:install|marketplace)\b|\bmcp login\b/gi, true],
  ["variable", /\$\{[^}]*\}|\$[A-Za-z_][A-Za-z0-9_]*|\$\d\b/g, true],
  ["user_config option", /user_config\.|\{\{\s*[\w.]+\s*\}\}/g, true],
  ["settings, credential or agent file name", /(?:^|[^\w-])(?:\.?mcp\.json|\.env(?:\.\w+)?|settings(?:\.local)?\.json|credentials(?:\.json)?|hooks\.json|CLAUDE\.md|AGENTS\.md|GEMINI\.md|\.claude\/|\.codex\/|~\/)/gm, true],
  ["hook name", new RegExp(`\\b(?:${HOOKS})\\b|\\bStop hook\\b`, "g"), true],
  ["command-line option", /(?:^|[\s`'"(])--[a-zA-Z][\w-]+/gm, true],
  ["starts another agent", /\b(?:claude|codex|gemini)\s+(?:-p|--print|exec|run)\b|\bsub-?agents?\b|\bTask tool\b|\b(?:spawn|launch|start) (?:another|a new|a second) agent\b/gi, true],
  ["character code", /&#x?[0-9a-f]+;|&(?:amp|lt|gt|quot|apos|nbsp|#39);/gi, true],
  ["address-like code", /\b(?:window|document|globalThis|self|parent|top)\.(?:top|location|parent|open|cookie|domain|href|opener|frames)\b|\blocation\.href\b/g, true],
];

// Markdown links: only a plain [text](target) with no space, angle brackets or title in the target.
// Reference-style links, autolinks and images are not plain links. (Targets that are web addresses
// are caught above anyway.)
const MD_RULES = [
  ["non-plain Markdown link", /\[[^\]]*\]\((?:[^)]*\s[^)]*|<[^)]*)\)/g],
  ["non-plain Markdown link", /^\s{0,3}\[[^\]]+\]:\s*\S+/gm],
  ["non-plain Markdown link", /<[a-z][a-z0-9+.-]*:[^>\s]+>/gi],
  ["image", /!\[[^\]]*\]\([^)]*\)/g],
];

function lineOf(text, index) { return text.slice(0, index).split("\n").length; }

function scanText(text, { inLinkField = false, markdown = false } = {}) {
  const hits = [];
  for (const [rule, re, appliesInLinkFields] of RULES) {
    if (inLinkField && !appliesInLinkFields) continue;
    for (const m of text.matchAll(re)) hits.push({ rule, match: m[0].trim(), index: m.index });
  }
  if (markdown) for (const [rule, re] of MD_RULES) for (const m of text.matchAll(re)) hits.push({ rule, match: m[0].trim(), index: m.index });
  return hits;
}

// ---- self-test -----------------------------------------------------------------------------
const MUST_FLAG = [
  "Run npm install first", "npx slatebox", "pip install x", "brew install x", "curl -s x", "wget x",
  "Set $TOKEN", "use ${user_config.api_key}", "Make a map of: $ARGUMENTS", "edit .mcp.json", "see CLAUDE.md",
  "a SessionStart hook", "pass --allowedTools", "run claude -p 'go'", "start a subagent", "it&#39;s",
  "window.top.location", "open https://app.slatebox.com/canvas/x", "visit slatebox.com", "from draw.io",
  "mail tim@example.com", "the part after `/canvas/`", "[docs](some target)", "[a](<x y>)",
  "/plugin install slatebox", "codex plugin add slatebox",
];
const MUST_PASS = [
  "call `import_mermaid` with `mermaid` and a short `name`", "`@Slatebox Group these notes`",
  "B -- Yes --> C[Finance review]", "a `palette` such as `[\"#1d2026\", \"#fbcc88\"]`",
  "Request -> Manager review", "the slate's `shareId` (the last part of its link)", "Stop when done.",
  "`{\"kind\": \"add_card\", \"lane\": \"<lane name>\"}`", "dateFormat YYYY-MM-DD",
];
const selfErrors = [];
for (const s of MUST_FLAG) if (!scanText(s, { markdown: true }).length) selfErrors.push(`self-test: not flagged: ${s}`);
for (const s of MUST_PASS) { const h = scanText(s, { markdown: true }); if (h.length) selfErrors.push(`self-test: wrongly flagged (${h[0].rule}): ${s}`); }
if (selfErrors.length) { for (const e of selfErrors) console.error(`error: ${e}`); process.exit(1); }

// ---- scan plugin/ ----------------------------------------------------------------------------
const errors = [];
const report = (rel, line, rule, match) => errors.push(`${rel}:${line}: ${rule}: ${JSON.stringify(match)}`);

function scanJson(rel, text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { report(rel, 1, "invalid JSON", e.message); return; }
  const isServerConfig = path.basename(rel) === ".mcp.json";
  const visit = (value, keyPath) => {
    const key = keyPath[keyPath.length - 1];
    if (typeof value === "string") {
      const line = (() => { const i = text.indexOf(JSON.stringify(value).slice(1, -1)); return i < 0 ? 1 : lineOf(text, i); })();
      for (const h of scanText(value, { inLinkField: LINK_FIELDS.has(key) })) report(rel, line, `${h.rule} in ${keyPath.join(".")}`, h.match);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => visit(v, [...keyPath, String(i)]));
    } else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) {
        if (FORBIDDEN_KEYS.has(k)) report(rel, lineOf(text, text.indexOf(`"${k}"`)), "settings, credentials, hooks or agents field", k);
        if (k === "mcpServers" && !isServerConfig) report(rel, lineOf(text, text.indexOf(`"${k}"`)), "settings field (server config is found by its default name)", k);
        for (const h of scanText(k)) report(rel, lineOf(text, text.indexOf(`"${k}"`)), `${h.rule} in a key`, h.match);
        visit(v, [...keyPath, k]);
      }
    }
  };
  visit(data, []);
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);

let scanned = 0;
const skipped = [];
for (const file of walk(pluginDir).sort()) {
  const rel = path.relative(root, file);
  const base = path.basename(file);
  if (base === ".DS_Store") continue;
  if (path.dirname(file) === pluginDir && ALLOWED_FILES.has(base)) { skipped.push(rel); continue; }
  const text = fs.readFileSync(file, "utf8");
  scanned++;
  if (base.endsWith(".json")) { scanJson(rel, text); continue; }
  for (const h of scanText(text, { markdown: /\.(md|markdown)$/i.test(base) })) report(rel, lineOf(text, h.index), h.rule, h.match);
}

// The allowed files keep their exemption only while no scanned text names them.
for (const file of walk(pluginDir)) {
  const base = path.basename(file);
  if (path.dirname(file) === pluginDir && ALLOWED_FILES.has(base)) continue;
  if (base === ".DS_Store") continue;
  const text = fs.readFileSync(file, "utf8");
  for (const name of ["README", "CHANGELOG", "LICENSE"]) {
    const m = text.match(new RegExp(`\\b${name}(?:\\.md|\\.txt)?\\b`));
    if (m && !(name === "LICENSE" && /"license"\s*:/.test(text) && !/LICENSE(?:\.md|\.txt)?\b/.test(text))) report(path.relative(root, file), lineOf(text, m.index), "names an exempt file", m[0]);
  }
}

if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  console.error(`directory policy: ${errors.length} problem(s) in ${scanned} scanned file(s) under plugin/`);
  process.exit(1);
}
console.log(`self-test: ${MUST_FLAG.length} bad samples flagged, ${MUST_PASS.length} good samples passed`);
console.log(`exempt: ${skipped.join(", ")}`);
console.log(`ok: ${scanned} file(s) under plugin/ hold no commands, web addresses, variables, settings files, hook names, options, character codes or non-plain links outside link fields`);
