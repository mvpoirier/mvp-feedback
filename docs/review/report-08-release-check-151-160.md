# Report 08: Release Check of 1.5.1 to 1.6.0

- **Brief:** none. A check of today's releases, asked for in Mike's Workflow HQ project (29 Dec 2026).
- **Model:** Claude Opus 5.6 · **Effort:** not shown in the session · **Date:** 2026-12-29
- **Version reviewed:** `main` at 1.6.0 (`4c02776`)
- **Not independent:** Claude wrote this code.

**In short:** Saved comments are safe: 4,000 made-up banks came back from export and import exactly the same. One thing to fix in the Rubric Editor: a tab click that does nothing.

## What I Checked

- The whole diff from `9648fb5` to `4c02776`.
- Export and import of 4,000 random banks, with odd characters, line separators, blank endings and repeated shortcuts: no differences.
- Merging an older backup after editing a comment: the old wording is added beside the edited one, as the merge rule says.
- Headings when picks come from several criteria, and shortcut search in the built-in bank.
- The real extension in Chromium: the Rubric Editor and the side panel.

## Could Not Check

- A real Google Doc or ManageBac (brief 06 covers that).
- I did not run `node tools/test.js`.

## Findings

### 1. Emptying a cell, then clicking another criterion, needs two clicks

- **Severity:** Should fix
- **Confidence:** Certain
- **Where:** `extension/editor.js`, about line 231: `countCells` replaces the whole tab bar
- **Evidence:** In the Rubric Editor, empty a cell on criterion B, then click tab A with a normal press (90 ms): the editor stays on B. The second click works. Leaving the cell redraws the tabs between the press and the release, so the click lands on nothing. A press of 0 ms, as in an automatic test, works. No words are lost.
- **Suggested fix:** change the numbers in the tabs that are already there, instead of replacing the tabs. `newBox` and the refresh after `pendingReload` redraw in the same way, so check those too.


## Questions for the Builder

None.

## Builder's Check (Filled In by the Builder)

| # | Verdict | Reason |
|---|---|---|
| 1 | Confirmed | Also found in the builder's own re-check, and reproduced on 1.6.0 with a 90 ms press on a criterion, + Add Criterion and Remove. Fixed in 1.6.1 (PR #57): `afterClick` holds the redraw until the click has landed, in `commentBox`, `newBox` and the refresh after `pendingReload`. `node tools/test.js features` has a check that fails on 1.6.0. |
