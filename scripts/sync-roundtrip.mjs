#!/usr/bin/env node
// Vendors the diagram round trip's hook runtime from the slatebox-mcp npm package into
// plugin/scripts/roundtrip.mjs (with plugin/scripts/version.json naming its version), or checks
// that the vendored copy has not drifted from it.
//
//   node scripts/sync-roundtrip.mjs --from <path to slatebox-mcp>/src/roundtrip/hook.mjs --version X.Y.Z
//   node scripts/sync-roundtrip.mjs --npm X.Y.Z [--check]     fetch the published package with npm pack
//
// Release rule: vendor only from a published slatebox-mcp (0.21.0 or later), never from a branch.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(root, "plugin", "scripts", "roundtrip.mjs");
const versionFile = path.join(root, "plugin", "scripts", "version.json");
const { values } = parseArgs({ options: { from: { type: "string" }, npm: { type: "string" }, version: { type: "string" }, check: { type: "boolean" } } });
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

let source, version;
if (values.npm) {
  if (!/^\d+\.\d+\.\d+$/.test(values.npm)) throw new Error("--npm takes an exact version, such as 0.21.0");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "slatebox-mcp-"));
  const file = execFileSync("npm", ["pack", `slatebox-mcp@${values.npm}`, "--silent", "--pack-destination", dir], { encoding: "utf8" }).trim().split("\n").pop();
  execFileSync("tar", ["-xzf", path.join(dir, file), "-C", dir, "package/src/roundtrip/hook.mjs"]);
  source = fs.readFileSync(path.join(dir, "package/src/roundtrip/hook.mjs"));
  version = values.npm;
} else if (values.from) {
  source = fs.readFileSync(values.from);
  version = values.version ?? JSON.parse(fs.readFileSync(path.join(path.dirname(values.from), "../../package.json"), "utf8")).version;
} else {
  throw new Error("Give --npm X.Y.Z (a published slatebox-mcp) or --from <hook.mjs>.");
}

const header = `// Vendored from slatebox-mcp@${version} src/roundtrip/hook.mjs by scripts/sync-roundtrip.mjs. Do not edit here.\n`;
const body = source.toString("utf8").replace(/^#!.*\n/, "");
const wanted = "#!/usr/bin/env node\n" + header + body;
if (values.check) {
  const have = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
  const haveVersion = fs.existsSync(versionFile) ? JSON.parse(fs.readFileSync(versionFile, "utf8")).version : null;
  if (have !== wanted || haveVersion !== version) {
    console.error(`plugin/scripts/roundtrip.mjs has drifted from slatebox-mcp@${version} (${sha(have).slice(0, 12)} vs ${sha(wanted).slice(0, 12)}): run node scripts/sync-roundtrip.mjs --npm ${version}`);
    process.exit(1);
  }
  console.log(`plugin/scripts/roundtrip.mjs matches slatebox-mcp@${version}`);
} else {
  fs.writeFileSync(target, wanted);
  fs.writeFileSync(versionFile, JSON.stringify({ version, source: `slatebox-mcp@${version}`, sha256: sha(source) }, null, 2) + "\n");
  console.log(`vendored slatebox-mcp@${version} hook runtime into plugin/scripts/roundtrip.mjs`);
}
