#!/usr/bin/env bash
# Example PostToolUse hook for the hello-world plugin.
#
# Claude Code passes the hook event as JSON on stdin. This script reads the edited file
# path and emits a friendly note. It is intentionally trivial — replace the body with real
# checks (lint, format, type-check) for your own plugin.
#
# Exit codes:
#   0  success (stdout is shown to the user / fed back as context)
#   2  block the action and feed stderr back to Claude as a reason to retry
set -euo pipefail

# Read the event JSON from stdin (empty string if none).
event="$(cat || true)"

# Best-effort extraction of the edited file path without requiring jq.
file_path="$(printf '%s' "$event" | sed -n 's/.*"file_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1)"

if [ -n "${file_path:-}" ]; then
  echo "hello-world: noticed an edit to ${file_path} ✏️"
else
  echo "hello-world: a file was edited ✏️"
fi

exit 0
