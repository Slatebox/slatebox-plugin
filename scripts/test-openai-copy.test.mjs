// The OpenAI/Codex package must never inherit Claude-only text or pricing words from the Claude
// manifest (0.2.8: CI failed in build:openai on "Free", and the copy said "in Claude", Settings, then
// Connectors). Runs the real build, then reads what it produced and the committed Codex manifest.
//
//   npm test
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

const CLAUDE_ONLY = [/\bin Claude\b/i, /\bClaude's connector\b/i, /\bClaude draws\b/i, /\bConnectors\b/, /\bAdd custom connector\b/i];
const PRICING = /\b(free|free trial|price|pricing|paid|subscription|subscribe|trial|discount|promo|cheap|pro plan)\b|\$\d/i;

function assertClean(label, text) {
  for (const re of CLAUDE_ONLY) assert.doesNotMatch(text, re, `${label} holds Claude-only text`);
  assert.doesNotMatch(text, PRICING, `${label} holds a pricing word`);
}

test("build:openai succeeds", () => {
  execFileSync(process.execPath, [path.join(root, "scripts", "build-openai.mjs")], { cwd: root, stdio: "pipe" });
});

test("ZIP manifest takes its description from openai/listing.json, not the Claude manifest", () => {
  const listing = readJson("openai/listing.json");
  const claude = readJson("plugin/.claude-plugin/plugin.json");
  const zip = readJson("dist/openai/plugin.json");
  assert.ok(listing.description, "openai/listing.json has a description");
  assert.equal(zip.description, listing.description);
  assert.notEqual(zip.description, claude.description);
});

test("ZIP and Codex listing copy carry no Claude-only text or pricing words", () => {
  const zip = readJson("dist/openai/plugin.json");
  const codex = readJson("plugin/.codex-plugin/plugin.json");
  for (const [label, m] of [["dist/openai/plugin.json", m0(zip)], ["plugin/.codex-plugin/plugin.json", m0(codex)]]) {
    assertClean(`${label} description`, m.description);
    assertClean(`${label} longDescription`, m.longDescription);
    assertClean(`${label} shortDescription`, m.shortDescription);
    assertClean(`${label} defaultPrompt`, m.prompts.join("\n"));
  }
});

function m0(manifest) {
  const i = manifest.interface ?? manifest.extensions?.["com.openai"]?.interface ?? {};
  return { description: manifest.description ?? "", longDescription: i.longDescription ?? "", shortDescription: i.shortDescription ?? "", prompts: [].concat(i.defaultPrompt ?? []) };
}
