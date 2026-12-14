# Brief 07: Verify the 1.2.2 Fixes and the 1.2.3 and 1.2.4 Rubric

**Suggested reviewer:** needs Chrome · **Effort:** High · **Run with:** Neon High · Opus 5.5 High · **Branch:** `review/07-verify-1-2-2` · **Output:** `docs/review/report-07-verify-1-2-2.md` · **Version to review:** `main` at 1.2.4

## Goal

Check that the 1.2.2 fixes from reviews 01 to 04 really work in Chrome, and that the new Y11 U2 Physics Criteria D Research Project task rubric (1.2.3, strand Dii added in 1.2.4) is correct and is added once to existing banks.

## Context

- `CHANGELOG.md` (1.2.2, 1.2.3 and 1.2.4) says what changed. `README.md` and `AGENTS.md` give the rules.
- `extension/sidepanel.js`, `extension/editor.js`, `extension/rubric-tools.js`, `extension/task-rubrics.js` and `extension/manifest.json`.
- Old version for upgrade tests: tag `v1.2.1` (its `downloads/mvp-feedback.zip`). New version: `main`.
- Earlier reports: `docs/review/report-01-extension-audit.md` to `report-04-update-data-safety.md`.

## Tasks

1. Upgrade from 1.2.1 to 1.2.4 with a bank that has Y9 U2 Lab Design but no Criterion C, then with a fresh install: Criterion C is added once, picks and stars survive, and Y9 U2 is present.
2. Star a comment in the side panel while the Rubric Editor is open: the editor does not undo the star.
3. Import a damaged shared rubric file: it says it can't be read and adds nothing. Import a good one and check the "Import a Shared Rubric…" and "New Task Rubric" wording everywhere.
4. Y11 U2 Physics Criteria D Research Project: strands Di, Dii, Diii and Div are in order, marks 1 to 8, with sensible wording. It is added once to a bank that already has the task, and not duplicated after a second reload.
5. Check `manifest.json` has no http host permission and the `key` is unchanged.
6. Quick regression: Comments, Rubrics, Setup, import, export and Insert; no console errors.

## Out of Scope

- Changing code. Keyboard marking and real Google Docs Insert (briefs 05 and 06).

## Tools Needed

Chrome with the extension loaded unpacked (Developer mode); the 1.2.1 zip from the tag.

## Output

`docs/review/report-07-verify-1-2-2.md`, following `docs/review/TEMPLATE-report.md`.

## Done When

- Every task is answered ("no findings" counts), or marked not possible with the reason.
- Every finding has evidence and a severity.
- The report is in a pull request on `review/07-verify-1-2-2` and the queue row says **Done (PR #n)**.
