# Handoff

## Where Things Stand (2026-12-24)

- MVP Feedback 1.2.7 (2026-12-24, full audit, Mike's go): **the side panel and Rubric Editor no longer overwrite each other**. Every save goes through `RT.locked` and combines both copies with `RT.merge3` (`rubric-tools.js`); each window keeps `base`, the bank as last loaded or saved, and takes in the other's saves with `absorb`. Never write `bank` to storage without that. Also: Y11 U2 bank keys corrected and existing banks repaired once (`fileY11Comments`), grid renames move comments, `followPicks` keeps picks on renamed or moved comments.
- MVP Feedback 1.2.6 (2026-12-17, Mike): **Insert is back on Rubrics** beside Copy (⌘Return inserts again); **Auto-Clear** applies to both (`copyRubric`, `insertRubric`, `undoClear` in `sidepanel.js`; Insert clears after an insert or a fallback copy; `insert()` now returns true, "copied" or false).
- MVP Feedback 1.2.5 (2026-12-16): **Insert button removed from Rubrics**; Copy is the main button and an **Auto-Clear** switch (`prefs.autoClear`, default on, carries over an old "clear after Insert" off) sits beside it. `copyRubric` in `sidepanel.js` copies, then clears with Undo; ⌘Return copies. Comments tab Insert is unchanged. **Y11 U2 Div 1–8 reworded** (from Mike's U2 Vehicle Safety share file; Di, Dii, Diii already matched). New `rewrittenStrands` field in `task-rubrics.js` (key `id/criterion#strand@1.2.5`) swaps the old shipped text for the new once in existing banks, leaving edited comments alone; `mvp_espanso.yaml` Div lines edited in place (the merge tool would have kept both).
- MVP Feedback 1.2.4 (2026-12-11): **Dii added to Y11 U2 Physics Criteria D** (inferred from Mike's task sheet PDF, wording approved by Mike). New `laterStrands` field on a built-in task in `task-rubrics.js` plus a block in `addBuiltInTasks` (`sidepanel.js`) adds a strand once to existing copies (key `id/criterion#strand`, placed in order, own wording kept).
- MVP Feedback 1.0.4 ships Mike's bank built in (`extension/mvp_espanso.yaml`, 222 comments); the web app reads the same file. To update it, see "Updating Mike's Bank" in CLAUDE.md.
- Tabs: Comments (Favourites pinned on top, folding groups and criteria, drag to reorder, add/edit/delete with Undo, click to Insert), Rubrics (MYP Sciences with MYP 3 / MYP 5, DP IA grid from D1M-style codes, task rubrics such as Y9 U2 Lab Design, Copy / Insert / ✕ Clear), Setup (backup, Espanso export, import with Merge or Replace All, grids, settings, sites).
- The Espanso Helper web app downloads `downloads/mvp-feedback.zip` from https://mvpoirier.github.io/mvp-feedback/. `feedback-core.js` is copied in both repos; keep them the same. `task-rubrics.js` is MVP Feedback only (Mike, 10 Dec 2026): Espanso Helper no longer adds task rubrics and loads the MVP bank without them.
- Older releases (1.0.2 to 1.2.3), reviewers and website setup notes: `docs/handovers/handoff-to-2026-12-16.md`. Releases and versions: `CHANGELOG.md`.

## Open Work

- **1.3.0 polish** (8 items): plan in https://claude.ai/artifact/UtuYYWmjPAEjb4MWvhayCK. Mike asked to see mock-ups before it is built (24 Dec 2026).
- Mike to confirm the site and the download work after Pages is turned on.
