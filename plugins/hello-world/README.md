# hello-world

A worked example plugin for **claude-marketplace**. It demonstrates one of each component type
so you can see how they fit together — copy this directory to start a new plugin.

## What's inside

| Component | File | What it does |
|-----------|------|--------------|
| Command | `commands/greet.md` | `/greet [name] [language]` — greets someone. |
| Subagent | `agents/greeter.md` | A delegate that crafts polished greetings. |
| Skill | `skills/changelog/SKILL.md` | Generates a CHANGELOG entry from git history. |
| Hook | `hooks/hooks.json` + `scripts/post-edit-check.sh` | Runs after every `Write`/`Edit`. |

## Layout

```
hello-world/
├── .claude-plugin/
│   └── plugin.json          # manifest (ONLY file in .claude-plugin/)
├── commands/
│   └── greet.md
├── agents/
│   └── greeter.md
├── skills/
│   └── changelog/
│       └── SKILL.md
├── hooks/
│   └── hooks.json
├── scripts/
│   └── post-edit-check.sh   # invoked via ${CLAUDE_PLUGIN_ROOT}
└── README.md
```

## Try it

```bash
/plugin marketplace add ./claude-marketplace
/plugin install hello-world@claude-marketplace
#   (or, to force local scope: claude plugin install hello-world@claude-marketplace --scope local)

/greet Ada
/greet Ada French
# or ask: "use the changelog skill to summarize recent changes"
```

## Using it as a template

1. `cp -r plugins/hello-world plugins/<your-plugin>`
2. Rename in `.claude-plugin/plugin.json` and delete components you don't need.
3. Register it in `../../.claude-plugin/marketplace.json`.
4. `node ../../scripts/validate.mjs`

See the repo [`CONTRIBUTING.md`](../../CONTRIBUTING.md) for the full workflow.
