# claude-marketplace

A curated **Claude Code plugin marketplace** — a Git repository that hosts installable plugins
(skills, subagents, slash commands, hooks, and MCP servers) for the team to share.

> New here? Read this file top-to-bottom, then see [`CONTRIBUTING.md`](./CONTRIBUTING.md) to add
> a plugin, and [`CLAUDE.md`](./CLAUDE.md) for the conventions Claude Code follows in this repo.

---

## What is a plugin marketplace?

A **marketplace** is just a Git repo with a manifest at `.claude-plugin/marketplace.json` that
lists one or more **plugins**. A **plugin** is a self-contained bundle of Claude Code extensions:

| Component | What it adds | Where it lives in a plugin |
|-----------|--------------|----------------------------|
| **Skill** | A capability Claude can auto-invoke or you can call with `/name` | `skills/<name>/SKILL.md` |
| **Command** | A slash command (`/name`) | `commands/<name>.md` |
| **Subagent** | A specialized agent Claude can delegate to | `agents/<name>.md` |
| **Hook** | A script that runs on events (e.g. after a file edit) | `hooks/hooks.json` |
| **MCP server** | An external tool/data integration | `.mcp.json` |

Users **add the marketplace once**, then **install only the plugins they want**. Installed
plugins are versioned, update-aware, and isolated from each other.

---

## Quick start (for users)

```bash
# 1. Add this marketplace (one time). Use the GitHub shorthand, a Git URL, or a local path:
/plugin marketplace add <owner>/claude-marketplace
#   or: /plugin marketplace add https://github.com/<owner>/claude-marketplace.git
#   or: /plugin marketplace add ./claude-marketplace        # local clone

# 2. Browse and install:
/plugin                                   # interactive UI
/plugin install hello-world@claude-marketplace

# 3. Manage:
/plugin list                              # what's installed
/plugin update claude-marketplace         # pull the latest plugin versions
```

### Install scopes

| Scope | Stored in | Visibility |
|-------|-----------|------------|
| `user` | `~/.claude/settings.json` | You, across all projects |
| `project` | `.claude/settings.json` | Whole team (checked in) |
| `local` | `.claude/settings.local.json` | You, this project only (gitignored) |

The `/plugin install` **slash command** installs to user scope and lets you pick scope in the
interactive `/plugin` UI. To choose a scope non-interactively, use the **`claude` CLI binary**:

```bash
claude plugin install hello-world@claude-marketplace --scope project
```

### Enabling for a team via settings

To make a marketplace and plugins available to everyone on a project, check this into the
project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "claude-marketplace": {
      "source": { "source": "github", "repo": "<owner>/claude-marketplace" }
    }
  },
  "enabledPlugins": {
    "hello-world@claude-marketplace": true
  }
}
```

---

## Repository structure

```
claude-marketplace/
├── .claude-plugin/
│   └── marketplace.json          # THE manifest — every plugin is registered here
├── plugins/                      # one directory per published plugin
│   └── hello-world/              # ← worked example; copy it to start a plugin
│       ├── .claude-plugin/
│       │   └── plugin.json       # plugin manifest (ONLY this goes in .claude-plugin/)
│       ├── commands/greet.md     # a slash command
│       ├── agents/greeter.md     # a subagent
│       ├── skills/changelog/SKILL.md   # a skill
│       ├── hooks/hooks.json      # a hook
│       ├── scripts/              # scripts invoked by hooks (via ${CLAUDE_PLUGIN_ROOT})
│       └── README.md
├── templates/
│   └── plugin-template/          # minimal skeleton for a new plugin
├── scripts/
│   └── validate.mjs              # structural validator (no dependencies; needs Node 18+)
├── .github/                      # GitHub: CI workflow + PR/issue templates
│   ├── workflows/validate.yml
│   ├── pull_request_template.md
│   └── ISSUE_TEMPLATE/
├── .gitlab-ci.yml                # GitLab: CI pipeline (mirror of the GitHub workflow)
├── .gitlab/                      # GitLab: MR + issue templates
│   ├── merge_request_templates/
│   └── issue_templates/
├── CLAUDE.md                     # conventions for Claude Code in this repo
├── CONTRIBUTING.md               # how to add / change a plugin
└── README.md                     # you are here
```

### The golden rule of layout

`.claude-plugin/` holds **only** a manifest (`marketplace.json` at the repo root,
`plugin.json` inside each plugin). **All component folders live at the plugin root** —
`commands/`, `agents/`, `skills/`, `hooks/`, `.mcp.json`. This is the single most common
mistake; the validator checks for it.

---

## The marketplace manifest

`.claude-plugin/marketplace.json` lists every plugin. Minimal shape:

```json
{
  "name": "claude-marketplace",
  "owner": { "name": "Your Name", "email": "you@example.com" },
  "description": "What this marketplace offers",
  "plugins": [
    {
      "name": "hello-world",
      "source": "./plugins/hello-world",
      "description": "Short summary shown in the plugin browser",
      "version": "0.1.0"
    }
  ]
}
```

- `name`, `owner`, and `plugins` are **required**.
- Each plugin entry needs `name` and `source` (everything else is optional but encouraged).
- **`source`** can be a local path (`./plugins/x`), or a remote object — see below.

### Plugin source types

| Type | Example |
|------|---------|
| Local path | `"./plugins/my-plugin"` |
| GitHub | `{ "source": "github", "repo": "owner/repo", "ref": "v1.0.0" }` |
| Git URL | `{ "source": "url", "url": "https://gitlab.com/team/plugin.git" }` |
| Git subdirectory | `{ "source": "git-subdir", "url": "owner/repo", "path": "tools/plugin" }` |
| npm | `{ "source": "npm", "package": "@org/plugin", "version": "^2.0.0" }` |

---

## How to contribute a plugin (overview)

1. **Scaffold:** `cp -r templates/plugin-template plugins/<your-plugin>`
2. **Describe it:** edit `plugins/<your-plugin>/.claude-plugin/plugin.json`.
3. **Build it:** add commands / agents / skills / hooks at the plugin root.
4. **Register it:** add an entry to `.claude-plugin/marketplace.json`.
5. **Validate:** `node scripts/validate.mjs` (and `claude plugin validate .` if available).
6. **Open a PR** using the template.

Full details, including frontmatter references and the review checklist, are in
[`CONTRIBUTING.md`](./CONTRIBUTING.md).

---

## Testing a plugin locally before publishing

```bash
# Point Claude Code at your working copy and install from it:
/plugin marketplace add ./path/to/claude-marketplace
/plugin install <your-plugin>@claude-marketplace
#   (or, to force local scope non-interactively:
#    claude plugin install <your-plugin>@claude-marketplace --scope local)
# Iterate, then: /plugin update claude-marketplace
```

---

## License

See [`LICENSE`](./LICENSE). Each plugin may declare its own `license` in `plugin.json`.
