#!/usr/bin/env bash
# PreToolUse hook: runs the screenshot check before any `git push`.
# Exit 2 blocks the push and shows Claude what failed.
cmd=$(jq -r '.tool_input.command // ""')
case "$cmd" in
  *"git push"*) ;;
  *) exit 0 ;;
esac
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0
node scripts/check-pages.js
