#!/bin/sh
# Prints the CHANGELOG.md notes for one version (default: the version in extension/manifest.json).
# Used by the Release workflow; exits with an error if the version has no section.
set -e
cd "$(dirname "$0")/.."
v=${1:-$(sed -n 's/.*"version": *"\([0-9.]*\)".*/\1/p' extension/manifest.json)}
notes=$(awk -v v="$v" '
  /^## / { on = ($2 == v) ; next }
  on' CHANGELOG.md)
if [ -z "$(printf '%s' "$notes" | tr -d '[:space:]')" ]; then
  echo "CHANGELOG.md has no notes for $v. Add a \"## $v (YYYY-MM-DD)\" section." >&2
  exit 1
fi
printf '%s\n' "$notes" | sed -e '/./,$!d'
