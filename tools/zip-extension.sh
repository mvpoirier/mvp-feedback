#!/bin/sh
# Rebuilds downloads/mvp-feedback.zip from the extension/ folder.
# Run from the repo root whenever extension/ changes (and bump the version in extension/manifest.json).
# The Espanso Helper web app's Get MVP Feedback button fetches this zip from GitHub Pages and adds the
# teacher's own bank (seed-bank.json) in the browser, so no one's comments are ever stored in the repo.
set -e
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
cp -R extension "$tmp/MVP Feedback"
rm -f "$tmp/MVP Feedback/seed-bank.json"
cp CHANGELOG.md "$tmp/MVP Feedback/CHANGELOG.md"   # read by What's New in Setup
rm -f downloads/mvp-feedback.zip
(cd "$tmp" && zip -qrX - "MVP Feedback" -x '*.DS_Store') > downloads/mvp-feedback.zip
rm -rf "$tmp"
echo "Built downloads/mvp-feedback.zip (version $(grep '"version"' extension/manifest.json | sed 's/[^0-9.]//g'))"
