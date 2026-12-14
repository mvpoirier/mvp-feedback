# Report 04: Your Data Survives the 1.1.0 Update

- **Brief:** [brief-04-update-data-safety.md](brief-04-update-data-safety.md)
- **Model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`) · **Effort:** Medium (the brief suggests Opus 5.5 High; the code reading and tests were done at Medium, so treat "Likely" items with that in mind) · **Date:** 2026-12-10
- **Version reviewed:** `main` at 1.2.1 (the brief says 1.1.0; the app has moved on, so I updated from 1.0.9, 1.1.0 and 1.2.0 to **1.2.1**). Old versions came from tags `v1.0.9`, `v1.1.0` and `v1.2.0`.

## What I Checked

- Chrome (Chromium, headless new mode, Linux) with the extension loaded unpacked through Playwright. "Replace the folder and reload" was done by copying the 1.2.1 zip contents over the old folder and relaunching the same profile (the extension ID is fixed by the manifest `key`, so storage carried over).
- Old data was created by writing to `chrome.storage.local` from the side panel page (stars, edits, one added comment, reordered groups, settings, folded group, years) and by clicking level buttons for picks. Stars and edits were **not** made by clicking in the Comments tab.
- Restore, Share File and crafted-file tests ran in the side panel page by choosing files in the Import file box.
- The side panel and editor consoles were captured during every run.

## Could Not Check

- Real Chrome on a Mac, Safari/other profiles, and the Espanso Helper web app's real zip (I made a `seed-bank.json` by hand in the same shape instead: `{id, createdAt, programmes, comments}`).
- The 1.1.0-specific upgrade (tag `v1.1.0` to `main`) was run only as a quick start-up check, not the full task list. Results were the same as 1.0.9 and 1.2.0.

## Results by Task

| # | Task | Result |
|---|---|---|
| 1 | Set up 1.0.9 | Pass. Bank loaded (221 comments, 6 groups incl. Y9 U2 Lab Design). 3 stars, 2 edits (one in a Y9 U2 strand), 1 added comment, 1 deleted comment, reordered groups, settings, a year choice and one picked level were set. |
| 2 | Update the way the site says | **Findings 1 and 2.** Comments, stars (3 → 3), edits, the added comment, group order, settings, years and folded group all survived. Y9 U2 Lab Design is in Y9 Science with the edit kept and appears once. **But Criterion C was not added, and the rubric picks were lost.** |
| 3 | Reload again and restart Chrome | Pass for "nothing added twice and nothing removed comes back" (223 comments before and after; the deleted DP IA comment stayed deleted; no duplicate groups). The missing Criterion C never arrives (Finding 1). |
| 4 | New 1.1.0 data and restore | Pass. A class, a task with two criteria with different marks per criterion (A: 1–2…7–8; C: 1–2, 3–4, 5–6 from a pasted table) was made. Backup then Replace All into a fresh profile gave identical programmes, classes, comments, strands, levels and per-criterion marks (compared with sorted keys). |
| 5 | Share File round trip | Pass for a normal file: it arrived as a new task in its own class, other comments untouched, no duplicates. **Finding 3** for damaged files. |
| 6 | Download with a bank over an existing install | Pass. The "A Bank Came With This Download" notice and the Setup dot appeared; Merge (Keep Mine) added the 2 new comments and kept edits and stars; the notice did not return after a reload. (Replace All was not run.) Finding 4 is about a **first** install from such a download. |
| 7 | Console | No script errors in normal use. Two red `ERR_FILE_NOT_FOUND` lines show on every open (see Finding 6). Errors from damaged files are in Finding 3. |

## Findings

### 1. Updating to 1.2.1 never adds Criterion C to Y9 U2 Lab Design, and marks it as done

- **Severity:** Must fix
- **Confidence:** Certain in my test setup (every run); timing in real Chrome may differ, so Mike's own update may have been lucky.
- **Where:** `extension/sidepanel.js`: the `chrome.storage.onChanged` listener (just above the keyboard-marking section) and the start-up block at the very end of the file (`autoGrids`, `repairBuiltInGrids`, `addBuiltInTasks`).
- **Evidence:** Starting from 1.0.9, 1.1.0 or 1.2.0 with a Y9 U2 Lab Design task, and loading 1.2.1: Y9 U2 ends with one criterion (`B`) and `tasksAdded` already contains `y9u2-lab-design/C: Processing and evaluating`. A debug copy logged that the in-memory task had two criteria just before `save()`, and one when `save()` ran. Cause: while start-up code is still working, it writes other storage keys (`codeGridsDone`, `builtInGridsRepaired`, `tasksAdded`, `classesFiled`). The change listener only ignores a change if it has `bank` with the same `updatedAt`; a change without `bank` falls through to `loadState()`, which replaces the in-memory `bank` with the stored copy. `addBuiltInTasks` then saves that stale copy, so its additions vanish, and the "done" flags stop it trying again.
- **Suggested fix:** Ignore storage changes until start-up has finished (I tried a one-flag version in a copy: Criterion C appears and picks survive). More robust: only mark a task or criterion "done" after the bank that contains it was saved, and have the listener skip changes made by this same window (for example by comparing a write id).
- **Repair for people already hit:** the flags are already set, so a later release needs a one-off check ("Y9 U2 exists, has no C, flag set → add C once").

### 2. Picked levels and the open rubric are lost on update

- **Severity:** Should fix
- **Confidence:** Likely (same root cause as 1; picks lost in all three upgrade runs)
- **Where:** `sidepanel.js` `render()` / `saveRubric()` / `loadRubric()` and the listener in Finding 1.
- **Evidence:** Before the update `rubricState` held an MYP Sciences pick. After it: `picks: []`. In another run where I had reordered groups, the open rubric became the first group (DP Internal Assessment), the default. A `render()` triggered by the early storage events runs `saveRubric()` with the empty default before `loadRubric()` has read the saved state. The changelog and site say picks are kept until Clear or Insert. Normal close and reopen keeps picks (tested 3 reloads and a browser restart).
- **Suggested fix:** Same as Finding 1 (no early re-render), and have `saveRubric()` do nothing until `loadRubric()` has finished.

### 3. A damaged Share File half-adds a task and gives no message

- **Severity:** Should fix
- **Confidence:** Certain
- **Where:** `sidepanel.js` `importFile()` and `importShared()`; `rubric-tools.js` `RT.addShared()`.
- **Evidence:** I imported crafted `.json` files in Setup → Import File.
  - A share file with `"comments": [null, {...}]`: `RT.addShared` pushes the task into the bank, then throws on the `null`. The `try { … } catch(e){}` in `importFile` swallows it and falls through to the backup import path, which throws again (`Cannot read properties of null (reading 'replace')`) with **no message to the teacher**. The half-made task stayed in memory and was saved by the next change (it showed in the Class list after a reload).
  - A share file whose `programme.criteria` is a string (not a list): same swallow, then the normal "Import" dialog opens for what is really a rubric file.
  - A backup with `"comments": [null]` throws the same error with no message.
  - HTML in names (`<img onerror=…>`, `<script>`) is shown as plain text, and `__proto__` keys did nothing. **No code ran.**
- **Suggested fix:** Check the shape of a file first (every comment an object, `criteria` a list, and so on) and show "This file can't be read" for anything else. Build the new task on a copy and add it only when it is complete. Don't let a failed rubric import fall into the backup path.

### 4. A first install from a web-app download can end with no Y9 U2 Lab Design, permanently

- **Severity:** Must fix
- **Confidence:** Certain in my setup (3 of 3 fresh profiles)
- **Where:** same race as Finding 1, in the first-run path (`chrome.storage.local.set({bank, seedId})` fires the listener, then `addBuiltInTasks`).
- **Evidence:** A fresh profile loaded with a zip that has a small `seed-bank.json`: the bank is the seed's (2 comments), `tasksAdded` lists `y9u2-lab-design`, but there is no Y9 U2 Lab Design group. That breaks "every MVP rubric stays published" for the Get MVP Feedback for Chrome path (the built-in-only path is fine because Y9 U2 is already in the yaml). With the "ignore until ready" change from Finding 1 the task appeared.
- **Suggested fix:** As in Finding 1.

### 5. The backup says "keeps everything" but leaves out settings

- **Severity:** Idea
- **Confidence:** Certain
- **Where:** `exportBackup()` (programmes, comments, favOrder, classes only) and the hint in Setup → Your Bank ("The backup keeps everything: groups, order, stars and rubric grids").
- **Evidence:** Text size, switches, allowed sites, folded groups, year choices and rubric picks are not in the backup, so after a restore they return to defaults. This is probably fine; the words are a little strong.
- **Suggested fix:** Say "groups, order, stars, grids, classes and tasks" instead of "everything", or add the settings to the backup.

### 6. Two red console errors on every open

- **Severity:** Idea
- **Confidence:** Certain
- **Where:** `loadSeed()` (`fetch("seed-bank.json")`) and `loadChanges()` (`CHANGELOG.md`).
- **Evidence:** Chrome logs `net::ERR_FILE_NOT_FOUND` for each missing file. Anyone using the site's own download (no `seed-bank.json`) sees one red error each time the panel opens; loading `extension/` straight from the repo shows two. Harmless, but it makes real errors harder to spot when Mike checks the console.
- **Suggested fix:** Optional. Remember "no seed file" once in storage, or let `tools/zip-extension.sh` write a tiny `seed-bank.json` flag. Not important.

## Questions for the Builder

1. Does Mike's own Chrome ever hit Finding 1? The 1.2.0 → 1.2.1 update worked for him. Timing of storage events may differ in real Chrome, so the bug could be intermittent for him but common for others.
2. When a built-in task already exists with the same name but is the teacher's own (no `task.id`), `addBuiltInTasks` skips adding it and marks it done. Is that intended? (Probably yes.)

<<<<<<< HEAD
## Builder's Check (Filled In by the Builder)

| # | Verdict | Reason |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| 4 | | |
| 5 | | |
| 6 | | |
=======
## Builder's Check (Filled In by the Builder, 10 Dec 2026)

| # | Verdict | Reason |
|---|---|---|
| 1 | Confirmed, fixed in 1.2.2 | Read the code: the change listener reloads the stored bank while start-up is still writing keys. Fixed with a start-up flag, plus a one-time repair for 1.2.1 banks missing C. |
| 2 | Confirmed, fixed in 1.2.2 | Same cause. Rubric saves now wait until start-up has finished. |
| 3 | Confirmed, fixed in 1.2.2 | Shape check first, built on a copy, "can't be read" message. Tested with the reviewer's file. |
| 4 | Confirmed, fixed in 1.2.2 | Same race on first install. Tested with a seed bank: Y9 U2 now arrives. One-time repair for download banks missing it. |
| 5 | Confirmed, text fixed | Hint now lists groups, order, stars, grids, classes and tasks. |
| 6 | Not doing | Harmless red lines; a flag file would add more than it saves. |
>>>>>>> origin/main
