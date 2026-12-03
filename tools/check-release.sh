#!/bin/sh
# Checks that a version is ready to release: the zip was rebuilt for the manifest version
# and CHANGELOG.md has notes for it. Run by GitHub on every pull request and before each release.
set -e
cd "$(dirname "$0")/.."
v=$(sed -n 's/.*"version": *"\([0-9.]*\)".*/\1/p' extension/manifest.json)
z=$(unzip -p downloads/mvp-feedback.zip "MVP Feedback/manifest.json" | sed -n 's/.*"version": *"\([0-9.]*\)".*/\1/p')
if [ "$v" != "$z" ]; then
  echo "downloads/mvp-feedback.zip is version $z but extension/manifest.json says $v. Run: sh tools/zip-extension.sh" >&2
  exit 1
fi
sh tools/release-notes.sh "$v" > /dev/null
echo "Ready to release $v"
