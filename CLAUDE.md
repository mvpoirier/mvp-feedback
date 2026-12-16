# CLAUDE.md: Builder Rules

If your prompt says you are the reviewer, follow REVIEWER.md instead and ignore the builder rules below.

## Request From Workflow HQ (14 Dec 2026)

Mike asked, from Workflow HQ, for new reviewer work in this repo. **Builder only** (reviewers skip this section). On resume, before other work:

1. Find what was built, released or changed since the newest brief in `docs/review/QUEUE.md` that no brief covers yet (releases, merged PRs, new features or content), plus any fixes or ideas worth a reviewer's time.
2. Suggest reviewer briefs for them in **one multi-select pop-up** (recommended first), each with its effort level and Run with setup.
3. Write the briefs Mike picks to `docs/review/` and add their rows to `QUEUE.md` (briefs need no "go").
4. **Delete this whole section** in the same commit, so the Workflow HQ page stops showing "Reviewer work asked for". If Mike picks none, still delete it.

## Check Reviews From Workflow HQ (16 Dec 2026)

Mike asked, from Workflow HQ, for the finished reviewer work in this repo to be checked. **Builder only** (reviewers skip this section). On resume, before other work:

1. Check each finished review waiting in `docs/review/QUEUE.md` and any open reviewer PRs (when asked: brief 05 (PR #37), brief 07 (PR #38)): check each finding, merge what's good and plan fixes for what it found. Build after Mike's "go".
2. **Delete this whole section** in the same commit as the queue update, so the Workflow HQ page stops showing "Review check asked for". If nothing is waiting any more, still delete it.

@AGENTS.md

**Read `AGENTS.md` first.** This file is for the builder: the one session Mike is building with.

## Before Any Change

1. **Ask first.** Settle decisions with multiple-choice pop-ups, agree the checks, and start only after "start" or "go".
2. **One builder at a time.** `git pull` before starting.

## Releasing

Every change to `extension/`: bump `version` in `extension/manifest.json`, add a `## X.Y.Z (YYYY-MM-DD)` section with plain-language `- ` lines at the top of `CHANGELOG.md` (Mike sees them in Setup → What's New), run `sh tools/zip-extension.sh`, and commit the new `downloads/mvp-feedback.zip` with the change. `sh tools/check-release.sh` checks the zip and changelog match. Merge to `main` after Mike's "go"; Pages republishes within a few minutes, and the Release workflow tags `vX.Y.Z` and publishes a GitHub Release with the zip.

**Website** (`index.html`, `site/`): when a release changes something people can see, update its section in `index.html` (How to Use cards, install steps) and run `node tools/screens.js` to remake the screenshots. The version and What's New update themselves from `CHANGELOG.md`. The look comes from the main site's `/assets/site.css`; keep page-only styles in `site/page.css`.

If you change `feedback-core.js`, the Espanso Helper web app's copy needs the same change (in that repo, after Mike's go). `task-rubrics.js` is MVP Feedback only (Mike, 10 Dec 2026). A new criterion for a built-in task goes in its `moreCriteria`, and the side panel adds it once to banks that already have the task.

## Updating Mike's Bank

Mike sends a new `mvp_espanso.yaml` (exported from Espanso Helper) or says where it is. **Always merge, never replace** (Mike's rule, 3 Dec 2026, so task rubrics already shipped are never lost): run `node tools/merge-bank.js path/to/new.yaml`, which keeps every comment and group already in `extension/mvp_espanso.yaml` and adds what's new. Tell Mike about any shortcuts it reports as reworded (both versions are kept). Then bump the version, add "- Comment bank updated: …" to `CHANGELOG.md`, rebuild the zip and merge after his "go". Both MVP Feedback and the Espanso Helper web app then offer it as a newer bank (Merge, Replace All or Ignore).

## Lessons Learned

- Cloud sessions can't reach `github.io` or change repo settings. Ask Mike to check the live page.
- Merging needs Mike's explicit "go" for that merge.

## Working with Reviewers

- **Write a brief** when Mike hands work to a reviewer: copy `docs/review/TEMPLATE-brief.md` to `docs/review/brief-NN-<short-name>.md`, with **Goal**, **Context** (files and pages to read), **Tasks** (numbered), **Out of scope**, **Tools needed**, **Output** (exact file name and structure) and **Done when**. Keep it self-contained and model-neutral, with no secrets. Add a row to `docs/review/QUEUE.md` with an effort level (High for audits and design, Medium for proofreading and brainstorming, Highest only to re-check one disputed finding) and commit it. Briefs and the queue are working docs and need no "go".
- **Check the reviewer's work:** verify every finding against the actual code, content or sources, whatever model wrote it. Sort them into Confirmed, Rejected (with the reason) and Needs Mike. Don't merge any part of a reviewer PR outside `docs/review/` and `docs/ideas/`. Merge the report so the record is kept, mark the row **Checked** with a one-line outcome, and make the approved fixes in a normal build after Mike's "go".
- **Ideas** (`docs/ideas/`): check any new idea file the same way: add a **Claude's check** section (fit with the rules, effort, what it touches, risks, a suggestion), set its Status to **Checked** and update the index in `docs/ideas/README.md`. Then ask Mike about the checked ideas with one multiple-choice pop-up where he can pick several (Accept, Later or Not doing for each), and record his answer in each file's **Decision** and Status and in the index. Also log the decision in `docs/handoff.md`. Accepted ideas are built only after his "go". For fresh ideas, write an ideation brief (Medium effort) whose output is idea files in `docs/ideas/`.
- **No reviewer available:** do the brief yourself as a doc, marked "done by Claude" (and "not independent" where independence mattered).

Prompts for Mike to give a reviewer (the master wording is in `docs/workflow-prompts.md` in `mvpoirier/workflow-hq`, and the Workflow HQ page shows them filled in for this repo). Send Setup, then the second:

```
You are the reviewer for all github repos shared from mvpoirier. In the repo you are working in, read AGENTS.md and REVIEWER.md and follow them. Never change code.
```
```
Do the Open briefs in docs/review/QUEUE.md, one pull request each, skipping any whose branch already exists. If you are a Claude model, skip Non-Claude preferred briefs. If none are open, suggest fixes or ideas in a report.
```

## Resume

Read this file and `docs/handoff.md`, then tell Mike what's open. At the end of a release, update `docs/handoff.md`.

## Commits

End commit messages with the attribution trailer your session gives you.
