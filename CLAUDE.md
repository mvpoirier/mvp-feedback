# CLAUDE.md: Builder Rules

@AGENTS.md

**Read `AGENTS.md` first.** This file is for the builder: the one session Mike is building with.

## Before Any Change

1. **Ask first.** Settle decisions with multiple-choice pop-ups, agree the checks, and start only after "start" or "go".
2. **One builder at a time.** `git pull` before starting.

## Releasing

Every change to `extension/`: bump `version` in `extension/manifest.json`, run `sh tools/zip-extension.sh`, and commit the new `downloads/mvp-feedback.zip` with the change. Merge to `main` after Mike's "go"; Pages republishes within a few minutes.

If you change `feedback-core.js` or `task-rubrics.js`, the Espanso Helper web app's copies need the same change (in that repo, after Mike's go).

## Lessons Learned

- Cloud sessions can't reach `github.io` or change repo settings. Ask Mike to check the live page.
- Merging needs Mike's explicit "go" for that merge.

## Resume

Read this file and `docs/handoff.md`, then tell Mike what's open. At the end of a release, update `docs/handoff.md`.

## Commits

End commit messages with the attribution trailer your session gives you.
