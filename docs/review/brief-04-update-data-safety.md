# Brief 04: Your Data Survives the 1.1.0 Update

## Goal

Check that a teacher who used MVP Feedback 1.0.9 keeps everything when they update to 1.1.0: comments, edits, stars, order, folded groups, rubric picks and settings. Then check the new 1.1.0 data (classes, multi-criterion tasks, share files) survives a backup and restore.

## Context

- `CHANGELOG.md` (1.1.0 and 1.0.9), `README.md` and the site's update steps in `index.html`.
- `extension/sidepanel.js` (look for `chrome.storage.local`, `addBuiltInTasks`, `classesFiled`, `autoGrids`, `useSeed`), `extension/rubric-tools.js`, `extension/feedback-core.js`, `extension/task-rubrics.js`, `extension/editor.js`.
- Old version: tag `v1.0.9` (its `downloads/mvp-feedback.zip`, or `extension/` at that tag). New version: `main`.
- The extension ID is fixed by the `key` in `manifest.json`, so data in `chrome.storage.local` should stay when the folder is replaced and reloaded. Never change or remove that key.
- Decided by Mike, not bugs: built-in task rubrics are added once to every bank; every MVP rubric stays published.

## Tasks

1. **Set up 1.0.9:** load 1.0.9 unpacked, with a bank (the built-in one or an Espanso .yml). Star some comments, edit a few, add one, reorder and fold groups, change Setup switches, pick levels in Rubrics without inserting, and edit a strand comment in the Y9 U2 Lab Design task rubric. Note what you did.
2. **Update the way the site says:** replace the folder with 1.1.0 and reload, exactly as the update steps say. Everything from task 1 should still be there. Y9 U2 Lab Design should be in the Y9 Science class with your edit kept, and should not appear twice.
3. **Reload again and restart Chrome:** nothing should be added twice (task rubrics, classes, DP IA grids) and nothing you removed should come back.
4. **New 1.1.0 data:** make a class, a task with two criteria and different marks per criterion, and paste a table into it. Then use Setup backup, Start Over (or a fresh profile) and restore. Everything should come back as it was.
5. **Share File round trip:** export a task as a share file, import it in a second Chrome profile with a different bank. It should arrive as a new task in its class, without touching the other bank's comments.
6. **Download with a bank:** use Espanso Helper's **Get MVP Feedback for Chrome** zip over an existing 1.1.0 install. The newer-bank offer should appear, and Merge (Keep Mine) should keep your edits and stars.
7. **Console:** watch the side panel and Rubric Editor consoles for errors throughout.

## Out of Scope

- Rubrics tab usability and wording (briefs 02 and 03). Permissions and privacy (brief 01).
- Rewriting the code: describe fixes in words.

## Tools Needed

Desktop Chrome with Developer mode (two profiles for task 5). Git or the GitHub release page to get 1.0.9.

## Output

`docs/review/report-04-update-data-safety.md`, using `TEMPLATE-report.md`. For each task say Pass or the finding, with steps to repeat it.

## Done When

The report covers all 7 tasks, and the queue row says **Done (PR #n)**.
