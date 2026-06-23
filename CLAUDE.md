# CLAUDE.md

Guidance for Claude Code (and humans) working in the **claude-marketplace** repository.

## What this repo is

This is a **Claude Code plugin marketplace**: a Git repository that hosts installable
plugins. A plugin bundles any of: slash **commands**, **subagents**, **skills**, **hooks**,
and **MCP servers**. Users add the marketplace once with `/plugin marketplace add` and then
install individual plugins with `/plugin install <name>@claude-marketplace`.

Read `README.md` for the full overview and `CONTRIBUTING.md` for the authoring workflow.

## Repository layout

```
.
├── .claude-plugin/
│   └── marketplace.json        # THE marketplace manifest — lists every plugin
├── plugins/                    # one directory per published plugin
│   └── hello-world/            # worked example (copy it to start a new plugin)
├── templates/
│   └── plugin-template/        # minimal skeleton for new plugins
├── scripts/
│   └── validate.mjs            # structural validation (run before committing)
├── .github/                    # CI + PR/issue templates
├── CLAUDE.md                   # this file
├── README.md
└── CONTRIBUTING.md
```

## The two manifests (do not confuse them)

| File | Location | Purpose |
|------|----------|---------|
| `marketplace.json` | `.claude-plugin/marketplace.json` (repo root) | Lists all plugins in the marketplace. |
| `plugin.json` | `<plugin>/.claude-plugin/plugin.json` | Describes a single plugin. |

**Hard rule:** `.claude-plugin/` contains **only** the relevant manifest. Every component
directory (`commands/`, `agents/`, `skills/`, `hooks/`, `.mcp.json`) lives at the **plugin
root**, never inside `.claude-plugin/`.

## Conventions

- **Names are kebab-case.** Marketplace name, plugin names, command/skill/agent file names.
- **Local plugin sources start with `./`** in `marketplace.json` (e.g. `./plugins/foo`). Never `../`.
- **Skills** live at `skills/<skill-name>/SKILL.md` (a directory per skill), not as flat files.
- **Commands** are flat `.md` files in `commands/`. Prefer a skill over a command when the
  behavior benefits from supporting files or auto-invocation.
- **Plugin-relative paths in hooks and MCP configs use `${CLAUDE_PLUGIN_ROOT}`**, wrapped in
  double quotes inside shell commands: `"\"${CLAUDE_PLUGIN_ROOT}\"/scripts/x.sh"`.
- **Version with semver.** Bump a plugin's `version` in its `plugin.json` whenever its behavior
  changes, so installed users receive the update.
- Keep each plugin **self-contained** — it must work when copied out on its own.

## Frontmatter quick reference

- **Command** (`commands/*.md`): `description`, `argument-hint`, `allowed-tools`, `model`.
  Body supports `$ARGUMENTS`, `$1`, `$2`, `` !`cmd` ``, and `@file`.
- **Subagent** (`agents/*.md`): `name`, `description` (required), `tools`, `model`, `effort`.
  Plugin agents do **not** support `hooks`, `mcpServers`, or `permissionMode`.
- **Skill** (`skills/<name>/SKILL.md`): `name`, `description` (drives auto-invocation),
  `when_to_use`, `argument-hint`, `allowed-tools`, `disable-model-invocation`, `model`.

## Before you commit

1. Run the validator: `node scripts/validate.mjs`
2. If the CLI is available, also run: `claude plugin validate .`
3. Bump versions for any changed plugin and update its `CHANGELOG`/README if present.
4. Add new plugins to `.claude-plugin/marketplace.json`.

## When adding a new plugin (summary)

1. `cp -r templates/plugin-template plugins/<your-plugin>`
2. Edit `plugins/<your-plugin>/.claude-plugin/plugin.json` (`name`, `description`, `version`).
3. Add your components under the plugin root.
4. Register it in `.claude-plugin/marketplace.json`.
5. Validate, then open a PR (see `.github/pull_request_template.md`).

## What NOT to do

- Don't put component directories inside `.claude-plugin/`.
- Don't hardcode absolute paths — use `${CLAUDE_PLUGIN_ROOT}`.
- Don't commit secrets. MCP API keys belong in `userConfig` / environment, never in files.
- Don't reuse a reserved marketplace name (e.g. `anthropic-*`, `claude-plugins-official`).
