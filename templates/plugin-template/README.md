# CHANGE-ME

> Minimal plugin skeleton. Copy this directory, rename it, and edit the manifest.

## Quick start

```bash
cp -r templates/plugin-template plugins/<your-plugin>
```

Then:

1. Edit `.claude-plugin/plugin.json` — set `name` (kebab-case), `description`, `author`.
2. Keep only the components you need (`commands/`, `agents/`, `skills/`); delete the rest.
3. Add `hooks/hooks.json` and/or `.mcp.json` if required (see repo `CONTRIBUTING.md`).
4. Register the plugin in `.claude-plugin/marketplace.json` at the repo root.
5. Validate: `node scripts/validate.mjs`.

## What this plugin does

_Describe the plugin here: its purpose, the commands/skills/agents it provides, and how to use them._

## Components

| Component | File | Purpose |
|-----------|------|---------|
| Command | `commands/example.md` | _describe_ |
| Subagent | `agents/example-agent.md` | _describe_ |
| Skill | `skills/example-skill/SKILL.md` | _describe_ |
