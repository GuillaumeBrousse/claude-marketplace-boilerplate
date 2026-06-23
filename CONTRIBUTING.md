# Contributing to claude-marketplace

Thanks for adding to the marketplace! This guide walks through creating, authoring, validating,
and submitting a plugin. If you only want the conventions, see [`CLAUDE.md`](./CLAUDE.md).

---

## 1. Scaffold a new plugin

Run all commands in this guide **from the repo root** unless noted otherwise.

```bash
cp -r templates/plugin-template plugins/<your-plugin>
```

Plugin names are **kebab-case**, unique within the marketplace, and double as the namespace for
the plugin's components (e.g. `/<your-plugin>:<command>`).

## 2. Fill in the plugin manifest

Edit `plugins/<your-plugin>/.claude-plugin/plugin.json`. Only `name` is strictly required, but
fill in the rest:

```json
{
  "name": "your-plugin",
  "description": "One sentence on what it does and when to use it.",
  "version": "0.1.0",
  "author": { "name": "You", "email": "you@onit.com" },
  "license": "MIT",
  "keywords": ["..."]
}
```

> **Versioning:** if you set `version`, users only get updates when you bump it. If you omit it,
> every commit is treated as a new version. Prefer explicit semver and bump it on every behavior
> change.

## 3. Add components

Everything lives at the **plugin root** (never inside `.claude-plugin/`). Add only what you need.

### Slash command — `commands/<name>.md`

```markdown
---
description: Short summary shown in the / menu.
argument-hint: "[file]"
allowed-tools: Read, Grep
model: sonnet
---

Do X with $ARGUMENTS. Reference a file with @path. Run a command with !`git status`.
```

### Subagent — `agents/<name>.md`

```markdown
---
name: your-agent
description: What it specializes in and when Claude should delegate to it.
tools: Read, Grep, Glob
model: sonnet
effort: high
---

System prompt for the agent. Be specific about its job, method, and output format.
```

> Plugin-shipped agents support `name`, `description` (required), `tools`, `disallowedTools`,
> `model`, `effort`, `maxTurns`, `skills`. They do **not** support `hooks`, `mcpServers`, or
> `permissionMode`.

### Skill — `skills/<name>/SKILL.md`

```markdown
---
name: your-skill
description: What it does and the trigger conditions Claude should auto-invoke on.
when_to_use: Extra trigger phrases / examples.
allowed-tools: Read, Grep
---

# Your Skill

Step-by-step instructions. Bundle supporting files (reference.md, scripts/) in the same folder
and refer to them with ${CLAUDE_SKILL_DIR}.
```

Prefer a **skill** over a **command** when the behavior benefits from supporting files or from
Claude deciding when to invoke it automatically.

### Hook — `hooks/hooks.json`

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          { "type": "command", "command": "\"${CLAUDE_PLUGIN_ROOT}\"/scripts/check.sh" }
        ]
      }
    ]
  }
}
```

- Use `${CLAUDE_PLUGIN_ROOT}` for all plugin-relative paths, quoted as shown.
- Make scripts executable: `chmod +x scripts/*.sh`.
- Common events: `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`,
  `SubagentStop`, `PreCompact`, `SessionEnd`.

### MCP server — `.mcp.json`

```json
{
  "mcpServers": {
    "your-server": {
      "command": "${CLAUDE_PLUGIN_ROOT}/bin/server",
      "args": ["--port", "3000"],
      "env": { "API_KEY": "${user_config.api_key}" }
    }
  }
}
```

Never hardcode secrets — pull them from `${user_config.*}` (declare a `userConfig` block in
`plugin.json`) or the environment.

## 4. Register the plugin

Add an entry to `.claude-plugin/marketplace.json`:

```json
{
  "name": "your-plugin",
  "source": "./plugins/your-plugin",
  "description": "Short summary shown in the plugin browser.",
  "version": "0.1.0",
  "author": { "name": "You", "email": "you@onit.com" },
  "keywords": ["..."]
}
```

## 5. Validate

```bash
node scripts/validate.mjs          # structural checks (runs in CI too)
claude plugin validate .           # official CLI validation, if installed
```

Fix every error before opening a PR. The validator checks manifest validity, the
`.claude-plugin/` golden rule, skill/agent/command frontmatter, and hook path conventions.

## 6. Test it locally

```bash
/plugin marketplace add ./claude-marketplace
/plugin install your-plugin@claude-marketplace
#   (or, to force local scope non-interactively:
#    claude plugin install your-plugin@claude-marketplace --scope local)
# try your command/skill/agent, iterate, then:
/plugin update claude-marketplace
```

## 7. Open a pull request

Use the PR template. A reviewer will check the checklist below.

---

## Review checklist

- [ ] Plugin name is kebab-case and unique in the marketplace.
- [ ] `.claude-plugin/` contains **only** `plugin.json`; components are at the plugin root.
- [ ] `plugin.json` has `name`, `description`, and a semver `version`.
- [ ] Registered in `.claude-plugin/marketplace.json` with a `./plugins/...` source.
- [ ] Skills are `skills/<name>/SKILL.md`; frontmatter has `name` + `description`.
- [ ] Agents have a required `description`; no unsupported fields.
- [ ] Hooks use `${CLAUDE_PLUGIN_ROOT}`; scripts are executable.
- [ ] No secrets committed; MCP secrets via `userConfig`/env.
- [ ] `node scripts/validate.mjs` passes.
- [ ] Plugin README explains what it does and how to use it.

## Conventions recap

- kebab-case names everywhere; local sources start with `./`.
- semver versions, bumped on behavior change.
- self-contained plugins (work when copied out alone).
- `${CLAUDE_PLUGIN_ROOT}` for plugin-relative paths.

Questions? Open an issue using the **Question / help** template.
