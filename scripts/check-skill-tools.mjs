#!/usr/bin/env node
// Checks that the skills, commands and OpenAI test cases name only tools the plugin's MCP server
// serves: the Slatebox directory profile at https://app.slatebox.com/mcp/apps.
//
//   node scripts/check-skill-tools.mjs
//
// DIRECTORY_TOOLS mirrors DIRECTORY_TOOLS in the app's web/app/server/mcp/directory.mjs
// (Slatebox/slatebox). Update both together when the profile's tools change.
//
// Every backticked snake_case word in a skill or command is read as a tool name unless it is in
// NOT_TOOLS (plan operation kinds, edit kinds, error codes, status values). A name that is neither
// a directory tool nor in NOT_TOOLS fails the check, so a tool that only the power-user server
// (/mcp) serves, such as ask_agent or exec, cannot slip back in.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIRECTORY_URL = "https://app.slatebox.com/mcp/apps";

export const DIRECTORY_TOOLS = [
  "list_slates", "get_slate", "create_slate", "import_mermaid", "import_diagram", "export_mermaid",
  "edit_slate", "show_slate", "copy_slate", "delete_slate", "undo_my_edit", "redo_my_edit",
  "list_comments", "add_comment", "resolve_comments", "remove_comment",
  "create_slate_invite", "revoke_slate_invite",
  "create_presentation", "get_presentation", "style_presentation",
  "list_components", "get_component", "search_icons", "list_shapes", "apply_shape",
  // public courses (app 2026-12-04 on): a course built by conversation
  "start_course_build", "add_course_resource", "talk_course_build", "answer_course_interview", "get_course_build",
  "improve_course_build", "revise_course_section", "keep_course_section", "discard_course_section",
  "change_course_component", "check_course_build", "make_course_preview", "show_course", "publish_public_course",
  "list_my_courses", "set_course_visibility", "unpublish_course",
];
export const DIRECTORY_PROMPTS = ["mind_map", "flowchart", "project_plan", "presentation", "brainstorm", "build_course"];

// Words skills put in backticks that are not tools: what goes inside a tool's arguments or comes
// back in its answer.
const NOT_TOOLS = new Set([
  // edit_slate plan operations and workshop edits
  "add_component", "workshop_edits", "add_card", "add_lane", "rename_lane", "rename_card", "move_card", "remove_card",
  "link_tasks", "set_launch_day",
  "add_nodes", "update_nodes", "delete_nodes", "connect_nodes", "arrange_nodes",
  // answers and error codes
  "confirmation_required", "slate_changed", "edit_refused", "move_refused",
  "mermaid_invalid", "mermaid_unsupported", "mermaid_too_large", "insufficient_scope",
]);

// Single words that are tools elsewhere and must never appear as tools here.
const FORBIDDEN_WORDS = new Set(["exec", "describe"]);

const errors = [];
const usage = new Map();
const tools = new Set(DIRECTORY_TOOLS);

function scan(file, text) {
  const rel = path.relative(root, file);
  const used = new Set();
  for (const [, word] of text.matchAll(/`([a-z][a-z0-9]*(?:_[a-z0-9]+)+|[a-z]+)`/g)) {
    if (FORBIDDEN_WORDS.has(word)) { errors.push(`${rel}: names \`${word}\`, which ${DIRECTORY_URL} does not serve`); continue; }
    if (!word.includes("_")) continue;
    if (tools.has(word)) used.add(word);
    else if (!NOT_TOOLS.has(word)) errors.push(`${rel}: names \`${word}\`, which is not a tool of ${DIRECTORY_URL} (add it to NOT_TOOLS if it is not a tool)`);
  }
  usage.set(rel, [...used].sort());
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
for (const file of walk(path.join(root, "plugin", "skills")).filter((f) => f.endsWith(".md"))) scan(file, fs.readFileSync(file, "utf8"));
for (const file of walk(path.join(root, "plugin", "commands")).filter((f) => f.endsWith(".md"))) scan(file, fs.readFileSync(file, "utf8"));

// The OpenAI ZIP must point at the directory profile. Since 0.2.6 plugin/ holds no server config: in
// Claude the skills use the Slatebox connector, which serves this same profile.
const listing = JSON.parse(fs.readFileSync(path.join(root, "openai", "listing.json"), "utf8"));
if (listing.mcpServer?.url !== DIRECTORY_URL) errors.push(`openai/listing.json: mcpServer.url is ${listing.mcpServer?.url}, not ${DIRECTORY_URL}`);
for (const f of [".mcp.json", "mcp.json"]) if (fs.existsSync(path.join(root, "plugin", f))) errors.push(`plugin/${f} must not exist (the Claude directory refuses it; the skills use the Slatebox connector)`);

// OpenAI review test cases: every tool they name must exist.
for (const [i, t] of (listing.review?.test_cases?.positive ?? []).entries()) {
  const named = [].concat(t.tools_triggered ?? []).flatMap((s) => String(s).split(/[\s,]+/)).filter(Boolean);
  for (const n of named) if (!tools.has(n)) errors.push(`openai/listing.json: positive test ${i + 1} names ${n}, which is not a tool of ${DIRECTORY_URL}`);
}

for (const [file, used] of usage) console.log(`${file}: ${used.length ? used.join(", ") : "(no tools)"}`);
const unused = DIRECTORY_TOOLS.filter((t) => ![...usage.values()].some((u) => u.includes(t)));
console.log(`directory tools no skill names: ${unused.join(", ") || "none"}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  process.exit(1);
}
console.log(`ok: every tool named is one of the ${DIRECTORY_TOOLS.length} tools of ${DIRECTORY_URL}`);
