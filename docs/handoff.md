# Handoff

## Where Things Stand (2026-12-03)

- MVP Feedback 1.0.4 ships Mike's bank built in (`extension/mvp_espanso.yaml`, 222 comments); the web app reads the same file. To update it, see "Updating Mike's Bank" in CLAUDE.md.
- MVP Feedback 1.0.3 adds What's New in Setup. Versions are in `CHANGELOG.md`; merging a new version to `main` makes a GitHub Release (`.github/workflows/release.yml`).
- MVP Feedback 1.0.2: moved here from `mvpoirier/espanso-helper` (where it was MVPraise 1.0 and 1.0.1) and renamed. Same extension ID (manifest `key`), so data carries over.
- Tabs: Comments (Favourites pinned on top, folding groups and criteria, drag to reorder, add/edit/delete with Undo, click to Insert), Rubrics (MYP Sciences with MYP 3 / MYP 5, DP IA grid from D1M-style codes, task rubrics such as Y9 U2 Lab Design, Copy / Insert / ✕ Clear), Setup (backup, Espanso export, import with Merge or Replace All, grids, settings, sites).
- The Espanso Helper web app downloads `downloads/mvp-feedback.zip` from https://mvpoirier.github.io/mvp-feedback/. `feedback-core.js` and `task-rubrics.js` are copied in both repos; keep them the same.

- Reviewers (4 Dec 2026, from Workflow HQ): `REVIEWER.md`, `docs/review/` (empty queue and templates) and `docs/ideas/` set up as in Mike's other repos; roles in `AGENTS.md`, builder steps under Working with Reviewers in `CLAUDE.md`. The repo is now on the Workflow HQ page.

- Website (4 Dec 2026): `index.html` replaces the README-rendered page, in the main site's style, with a direct download, install steps, How to Use cards with real screenshots (`site/screens/`, remade by `node tools/screens.js`) and What's New read from `CHANGELOG.md`.

## Open Work

- Mike to confirm the site and the download work after Pages is turned on.
