#!/usr/bin/env bash
# Fails when the commits from $1 to $2 change a stage and not STATUS.md (AGENTS.md, "Status page").
set -euo pipefail
changed=$(git diff --name-only "$1" "$2")
stages=$(grep -E '^(src|data)/stages/' <<<"$changed" || true)
if [ -n "$stages" ] && ! grep -qx 'STATUS.md' <<<"$changed"; then
  echo "ERROR: a stage changed, but STATUS.md did not. Update its row and add a line under Latest. Changed:"
  echo "$stages"
  exit 1
fi
echo OK
