<!-- Thanks for contributing to claude-marketplace! Fill in the sections below. -->

## What does this MR do?

<!-- New plugin? Change to an existing one? Docs/infra? Briefly describe. -->

## Plugin(s) affected

<!-- e.g. plugins/my-plugin (new), or "n/a" for repo-level changes -->

## Checklist

- [ ] Plugin name is kebab-case and unique in the marketplace.
- [ ] `.claude-plugin/` contains **only** `plugin.json`; components live at the plugin root.
- [ ] `plugin.json` has `name`, `description`, and a semver `version`.
- [ ] Registered in `.claude-plugin/marketplace.json` with a `./plugins/...` source.
- [ ] Skills are `skills/<name>/SKILL.md` with `name` + `description` frontmatter.
- [ ] Agents have a required `description`; no unsupported fields.
- [ ] Hooks use `${CLAUDE_PLUGIN_ROOT}`; any `*.sh` scripts are executable (`chmod +x`).
- [ ] No secrets committed (MCP secrets via `userConfig` / env).
- [ ] `node scripts/validate.mjs` passes locally.
- [ ] Bumped the plugin `version` if behavior changed.
- [ ] Plugin README explains what it does and how to use it.

## How I tested it

<!-- e.g. /plugin marketplace add ./claude-marketplace then /plugin install <plugin>@claude-marketplace (or `claude plugin install <plugin>@claude-marketplace --scope local`) -->

/assign me
