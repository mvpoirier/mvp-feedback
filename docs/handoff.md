# Handoff

## Where Things Stand (2026-12-10)

- MVP Feedback 1.2.1: **Y9 U2 Lab Design gets Criterion C** (strands i–v, marks 1–8, from Mike's Jan 2023 PDF; marks 1 and 2 reworded slightly so they differ, Mike's choice). It sits in the task's `moreCriteria` in `task-rubrics.js` and in `mvp_espanso.yaml` (merged with `tools/merge-bank.js`). `addBuiltInTasks` adds a new criterion once to a bank's existing copy (`tasksAdded` key `id/criterion`); a C the teacher already made only gets its empty cells filled; a deleted task stays deleted. **IB Rubric Library** (renamed) is first in the Class list and at the top of the Rubric Editor's side list. The ⋯ button toggles its menu. `repairBuiltInGrids` runs once (`builtInGridsRepaired`): a built-in grid group (DP IA, MYP Sciences) with no grid in the bank gets it back from codes or the built-in bank (Mike couldn't see DP IA in the library).

- MVP Feedback 1.2.0 (from the UI and UX review of 9 Dec 2026, Mike's choices): **keyboard marking** on Rubrics (`rubricKey` in `sidepanel.js`: a number picks that level on the highlighted strand and moves on, ↑ ↓ strands, ← → criteria, 0 clears, ⌘Return inserts; D R M by letter); **Text Size** in Setup (Small, Medium, Large; `prefs.textSize`, a zoom on the panel's body); **Comments tab**: counts say how many comments are in Rubrics, groups with no comments fold under Empty Groups, and Edit, Copy and the star always show. Mike chose NOT to mix general comments or a typed line into the Rubrics Feedback list, and to keep the two apps' own looks and names. Not tested in a live Chrome: whether the side panel keeps keyboard focus between students (click the panel once first). Review notes: the smaller items (bigger ⋯ menus, Setup order, one place to edit grids, Rubric Editor columns) were left for later.

- MVP Feedback 1.1.0 (rubric creation and editing, Mike's decisions 8 Dec 2026): **classes** (course and year, such as Y9 Science; each task in one class, Duplicate to reuse) stored as `task.class` plus `bank.classes` for order; **task rubrics with several criteria**, each criterion may have its own columns in `programme.critLevels` (see `feedback-core.js`; `FB.levels(p, crit)`); **+ Add Criterion** (general comments for the task's year, blank marks 1–8, or from another task); **New Task Rubric**; a full-page **Rubric Editor** (`extension/editor.html`, `editor.js`); **Paste a Table** (Docs, Sheets, Word); **Share File** (a `kind: "rubric"` .json, always imported as a new task). Shared logic is in `extension/rubric-tools.js`. Espanso Helper gets none of this (Mike's choice); only its copies of `feedback-core.js` and `task-rubrics.js` were kept the same. Mike keeps sending PDFs, which are still added as built-in rubrics.

- MVP Feedback 1.0.7 (PR #7, release v1.0.7): tabs go Rubrics, Comments, Setup (first open is Rubrics, then the last tab wins). Rubrics level buttons sit inline with each strand and never move; picked comments collect in a Feedback list (✎ edit, ✕ remove) grouped by criterion with a best-fit mark hint. The open rubric, criterion and picks are kept in `rubricState` until Clear or Insert; Clear has Undo.
- MVP Feedback 1.0.8: Feedback folds into a slim bar (tap to open the list over the panel) so it never covers the strands; hovering a level shows its comment in a preview strip that flips to the top if it would cover the button.
- Ideas Mike may want later: keyboard shortcuts on Rubrics, a student list, comment search on Rubrics, a one-off personal line.

- MVP Feedback 1.0.4 ships Mike's bank built in (`extension/mvp_espanso.yaml`, 222 comments); the web app reads the same file. To update it, see "Updating Mike's Bank" in CLAUDE.md.
- MVP Feedback 1.0.3 adds What's New in Setup. Versions are in `CHANGELOG.md`; merging a new version to `main` makes a GitHub Release (`.github/workflows/release.yml`).
- MVP Feedback 1.0.2: moved here from `mvpoirier/espanso-helper` (where it was MVPraise 1.0 and 1.0.1) and renamed. Same extension ID (manifest `key`), so data carries over.
- Tabs: Comments (Favourites pinned on top, folding groups and criteria, drag to reorder, add/edit/delete with Undo, click to Insert), Rubrics (MYP Sciences with MYP 3 / MYP 5, DP IA grid from D1M-style codes, task rubrics such as Y9 U2 Lab Design, Copy / Insert / ✕ Clear), Setup (backup, Espanso export, import with Merge or Replace All, grids, settings, sites).
- The Espanso Helper web app downloads `downloads/mvp-feedback.zip` from https://mvpoirier.github.io/mvp-feedback/. `feedback-core.js` is copied in both repos; keep them the same. `task-rubrics.js` is MVP Feedback only (Mike, 10 Dec 2026): Espanso Helper no longer adds task rubrics and loads the MVP bank without them.

- Reviewers (4 Dec 2026, from Workflow HQ): `REVIEWER.md`, `docs/review/` (empty queue and templates) and `docs/ideas/` set up as in Mike's other repos; roles in `AGENTS.md`, builder steps under Working with Reviewers in `CLAUDE.md`. The repo is now on the Workflow HQ page.

- Website (4 Dec 2026): `index.html` replaces the README-rendered page, in the main site's style, with a direct download, install steps, How to Use cards with real screenshots (`site/screens/`, remade by `node tools/screens.js`) and What's New read from `CHANGELOG.md`.

- MVP Feedback 1.0.9 (2026-12-05): the Rubrics menu groups Mike's built-in rubrics as **MVP Rubrics** (grids named in `mvp_espanso.yaml`, and task rubrics whose `task.id` is in `task-rubrics.js`); copies and the teacher's own go under **My Rubrics**. No MVP badge (Mike's choice), and not in Espanso Helper. Mike's rule: every rubric he gives stays built in.

## Open Work

- Mike to confirm the site and the download work after Pages is turned on.
