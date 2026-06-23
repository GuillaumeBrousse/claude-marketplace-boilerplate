---
name: changelog
description: Generates or updates a CHANGELOG entry from recent git history following the Keep a Changelog format. Use when the user asks to update the changelog, summarize recent changes, or prepare release notes.
when_to_use: The user asks to "update the changelog", "write release notes", or "summarize what changed".
argument-hint: "[version]"
allowed-tools: Read, Bash(git log:*), Bash(git diff:*), Edit
---

# Changelog

Produce a clear, human-readable changelog entry from recent git history.

## Steps

1. Inspect recent history to understand what changed:
   - !`git log --oneline -20`
2. Group changes under the **Keep a Changelog** headings, omitting any that are empty:
   - **Added** — new features
   - **Changed** — changes to existing behavior
   - **Fixed** — bug fixes
   - **Removed** — removed features
   - **Security** — security-relevant fixes
3. Write entries in the **imperative, user-facing voice** ("Add dark mode", not "added darkmode").
   Skip noise (merge commits, formatting-only changes, WIP).
4. Head the section with the version (`$1` if provided, otherwise `Unreleased`) and today's date.
5. If a `CHANGELOG.md` exists, prepend the new section below the title. Otherwise create one
   with a standard header.

## Output format

```markdown
## [<version>] - <YYYY-MM-DD>

### Added
- ...

### Fixed
- ...
```

Keep it concise. Favor a few meaningful lines over an exhaustive commit dump.
