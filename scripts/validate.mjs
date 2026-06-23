#!/usr/bin/env node
// Structural validator for the claude-marketplace repository.
//
// Dependency-free (Node 18+). Checks the marketplace manifest and every locally-sourced
// plugin against the conventions documented in CLAUDE.md / CONTRIBUTING.md.
//
// Usage:  node scripts/validate.mjs
// Exit:   0 = OK (warnings allowed), 1 = one or more errors.
//
// This is a fast structural pre-check. It does NOT replace `claude plugin validate .`.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SEMVER = /^\d+\.\d+\.\d+([-+].+)?$/;
const RESERVED_MARKETPLACES = new Set([
  "claude-code-marketplace", "claude-code-plugins", "claude-plugins-official",
  "claude-plugins-community", "claude-community", "anthropic-marketplace",
  "anthropic-plugins", "agent-skills", "anthropic-agent-skills",
  "knowledge-work-plugins", "life-sciences", "claude-for-legal",
  "claude-for-financial-services", "financial-services-plugins",
]);

const rel = (p) => relative(ROOT, p) || ".";

function readJSON(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    err(rel(path), `invalid or unreadable JSON — ${e.message}`);
    return null;
  }
}

// Minimal YAML frontmatter reader: returns the set of top-level keys and a raw map for
// simple `key: value` scalars. Sufficient for presence/format checks.
function readFrontmatter(path) {
  const text = readFileSync(path, "utf8");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const keys = new Set();
  const map = {};
  for (const line of m[1].split(/\r?\n/)) {
    const km = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (km) {
      keys.add(km[1]);
      map[km[1]] = km[2].trim();
    }
  }
  return { keys, map };
}

function listDirs(path) {
  if (!existsSync(path)) return [];
  return readdirSync(path).filter((n) => statSync(join(path, n)).isDirectory());
}
function listFiles(path, ext) {
  if (!existsSync(path)) return [];
  return readdirSync(path).filter(
    (n) => statSync(join(path, n)).isFile() && (!ext || n.endsWith(ext))
  );
}

// ── Marketplace manifest ────────────────────────────────────────────────────
const mfPath = join(ROOT, ".claude-plugin", "marketplace.json");
if (!existsSync(mfPath)) {
  err(".claude-plugin/marketplace.json", "missing — every marketplace needs this file");
  report();
}
const mf = readJSON(mfPath);
if (!mf) report();

const W = ".claude-plugin/marketplace.json";
if (typeof mf.name !== "string") err(W, "`name` is required (string)");
else if (!KEBAB.test(mf.name)) err(W, `\`name\` "${mf.name}" must be kebab-case`);
else if (RESERVED_MARKETPLACES.has(mf.name)) err(W, `\`name\` "${mf.name}" is reserved`);

if (!mf.owner || typeof mf.owner.name !== "string")
  err(W, "`owner.name` is required (string)");

if (!Array.isArray(mf.plugins) || mf.plugins.length === 0)
  err(W, "`plugins` must be a non-empty array");

// ── Each plugin entry ─────────────────────────────────────────────────────────
const seenNames = new Set();
for (const [i, entry] of (mf.plugins ?? []).entries()) {
  const at = `${W} → plugins[${i}]`;
  if (typeof entry.name !== "string") {
    err(at, "`name` is required (string)");
    continue;
  }
  const name = entry.name;
  if (!KEBAB.test(name)) err(at, `\`name\` "${name}" must be kebab-case`);
  if (seenNames.has(name)) err(at, `duplicate plugin name "${name}"`);
  seenNames.add(name);
  if (entry.version != null && !SEMVER.test(String(entry.version)))
    warn(at, `\`version\` "${entry.version}" is not semver`);

  if (entry.source == null) {
    err(at, "`source` is required");
    continue;
  }
  // Only local string sources are validated structurally; remote sources are trusted.
  if (typeof entry.source !== "string") {
    if (typeof entry.source !== "object")
      err(at, "`source` must be a path string or a source object");
    continue;
  }
  if (!entry.source.startsWith("./")) {
    err(at, `local \`source\` "${entry.source}" must start with "./"`);
    continue;
  }
  if (entry.source.includes("..")) err(at, "`source` must not contain `..`");
  validatePlugin(name, resolve(ROOT, entry.source));
}

function validatePlugin(entryName, dir) {
  const at = rel(dir);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    err(at, "plugin source directory does not exist");
    return;
  }

  // plugin.json
  const cpDir = join(dir, ".claude-plugin");
  const pjPath = join(cpDir, "plugin.json");
  if (!existsSync(pjPath)) {
    err(`${at}/.claude-plugin/plugin.json`, "missing plugin manifest");
  } else {
    const pj = readJSON(pjPath);
    if (pj) {
      const pa = `${at}/.claude-plugin/plugin.json`;
      if (typeof pj.name !== "string") err(pa, "`name` is required (string)");
      else {
        if (!KEBAB.test(pj.name)) err(pa, `\`name\` "${pj.name}" must be kebab-case`);
        if (pj.name !== entryName)
          warn(pa, `\`name\` "${pj.name}" differs from marketplace entry "${entryName}"`);
      }
      if (pj.version != null && !SEMVER.test(String(pj.version)))
        warn(pa, `\`version\` "${pj.version}" is not semver`);
      if (!pj.description) warn(pa, "missing `description` (recommended)");
    }
  }

  // Golden rule: .claude-plugin/ holds ONLY plugin.json
  if (existsSync(cpDir)) {
    for (const n of readdirSync(cpDir)) {
      if (n !== "plugin.json")
        err(`${at}/.claude-plugin/${n}`,
          "only plugin.json may live in .claude-plugin/ — move components to the plugin root");
    }
  }

  // Skills must be skills/<name>/SKILL.md
  const skillsDir = join(dir, "skills");
  if (existsSync(skillsDir)) {
    for (const f of listFiles(skillsDir, ".md"))
      err(`${at}/skills/${f}`, "skills must be skills/<name>/SKILL.md, not a flat file");
    for (const sName of listDirs(skillsDir)) {
      const sk = join(skillsDir, sName, "SKILL.md");
      if (!existsSync(sk)) {
        err(`${at}/skills/${sName}`, "missing SKILL.md");
        continue;
      }
      const fm = readFrontmatter(sk);
      const sa = `${at}/skills/${sName}/SKILL.md`;
      if (!fm) err(sa, "missing YAML frontmatter (--- block)");
      else if (!fm.keys.has("description")) warn(sa, "frontmatter missing `description`");
    }
  }

  // Agents: agents/*.md need a description
  for (const f of listFiles(join(dir, "agents"), ".md")) {
    const fm = readFrontmatter(join(dir, "agents", f));
    const aa = `${at}/agents/${f}`;
    if (!fm) err(aa, "missing YAML frontmatter (--- block)");
    else if (!fm.keys.has("description")) err(aa, "agent frontmatter requires `description`");
  }

  // Commands: commands/*.md should have a description
  for (const f of listFiles(join(dir, "commands"), ".md")) {
    const fm = readFrontmatter(join(dir, "commands", f));
    const ca = `${at}/commands/${f}`;
    if (!fm) warn(ca, "missing YAML frontmatter (--- block)");
    else if (!fm.keys.has("description")) warn(ca, "command frontmatter missing `description`");
  }

  // Hooks: valid JSON; plugin-relative paths should use ${CLAUDE_PLUGIN_ROOT}
  const hooksPath = join(dir, "hooks", "hooks.json");
  if (existsSync(hooksPath)) {
    const hooks = readJSON(hooksPath);
    if (hooks) {
      const blob = JSON.stringify(hooks);
      const ha = `${at}/hooks/hooks.json`;
      if (!hooks.hooks || typeof hooks.hooks !== "object")
        err(ha, "expected a top-level `hooks` object keyed by event name");
      const refsScripts = blob.includes("scripts/") || blob.includes(".sh");
      if (refsScripts && !blob.includes("CLAUDE_PLUGIN_ROOT"))
        warn(ha, "hook references a script but does not use ${CLAUDE_PLUGIN_ROOT}");
    }
  }

  // .mcp.json: valid JSON with mcpServers
  const mcpPath = join(dir, ".mcp.json");
  if (existsSync(mcpPath)) {
    const mcp = readJSON(mcpPath);
    if (mcp && !mcp.mcpServers)
      err(`${at}/.mcp.json`, "expected a top-level `mcpServers` object");
  }
}

report();

function report() {
  for (const w of warnings) console.log(`  warning  ${w}`);
  for (const e of errors) console.error(`  error    ${e}`);
  const plural = (n, s) => `${n} ${s}${n === 1 ? "" : "s"}`;
  if (errors.length === 0) {
    console.log(`\n✓ marketplace valid — ${plural(warnings.length, "warning")}.`);
    process.exit(0);
  }
  console.error(`\n✗ validation failed — ${plural(errors.length, "error")}, ${plural(warnings.length, "warning")}.`);
  process.exit(1);
}
