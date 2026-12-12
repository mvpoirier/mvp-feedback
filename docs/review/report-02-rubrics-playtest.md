# Report 02: Rubrics Tab Playtest

- **Brief:** [brief-02-rubrics-playtest.md](brief-02-rubrics-playtest.md)
- **Model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`) · **Effort:** Medium (the brief suggests Opus 5.5 High) · **Date:** 2026-12-10
- **Version reviewed:** `main` at 1.2.1 (the brief says 1.1.0). This also covers the 1.2.0 keyboard marking.

## What I Checked

Chromium (headless, Linux) with the unpacked extension driven by Playwright. I opened `sidepanel.html` as a normal tab at 420 px wide (and 320 px for the preview checks) and `editor.html` at 1280 px. Real clicks were used for levels, the year switch, Clear, the Class and criterion pickers and the keyboard. Some setup (a new class and task, a pasted table) was done by calling the same functions the dialogs call (`RT.newTask`, `RT.applyTable`), not by filling in the dialogs. This is **not** a human playtest on a Mac with a real Google Doc.

## Could Not Check

- Insert into a real Google Docs comment, and Copy then paste into one (no Google access).
- Pasting a table from real Google Docs, Sheets and Word clipboards (I pasted hand-written HTML and tab-separated text into the parser only).
- Dragging, the click count per student over 10 pieces of work, Tab/Enter/Escape order, the Feedback bar's edit (✎) and remove (✕) buttons, and DP IA's D, R, M keys (the grid loads and shows D1 to D3 with R, M and +).
- Rename, duplicate and delete of tasks and classes in the Rubric Editor; Share File in a second profile (tested in [report-04](report-04-update-data-safety.md)).
- Anything that needs a Mac keyboard (⌘ keys).

## Results by Task

| # | Task | Result |
|---|---|---|
| 1 | MYP | Pass. 3–4 on Ai gives the MYP 3 wording ("…with an example for each") and the MYP 5 wording ("…with examples") after the switch. The best-fit hint reads "about 3–4" for picks 3–4, 5–6 and 1–2. Buttons did not move. Finding 2 about the switch. |
| 2 | DP and task rubrics | Partly. Y9 U2 Lab Design shows criteria B and C; B has marks 1 to 8 (32 buttons for 4 strands), C shows 1 to 8 with its own five strands. Picks in B and C both land in Feedback ("2 comments · Bi Ci"). DP IA only opened. |
| 3 | Feedback list | Partly. Text for Insert and Copy is one comment per paragraph with a blank line between, in strand order (`rubricText()`). Clear gives the toast "Cleared. Undo". |
| 4 | Hover preview | Pass. At 320 px wide, dark mode, all 12 level buttons were hovered in turn and the preview strip never covered the hovered button. |
| 5 | Remembered state | Pass for close and reopen (3 reloads) and a browser restart: rubric, criterion and 2 picks were kept. **Fails after an update: Finding 3.** |
| 6 | Speed and keyboard | The keys work. With the panel clicked once: `3`, `5`, `7`, `1` picked Ai 3–4, Aii 5–6, Aiii 7–8, then `1` replaced Aiii with 1–2 (on the last strand the focus stays put). → moved to criterion B and `4` picked in it; `0` on a strand with no pick changed nothing. |
| 7 | Classes and tasks | Pass. Class → Task works; Y9 Science lists Y9 U2 Lab Design. New task with a pasted criterion kept its own marks (A 1–2…7–8, C 1–2, 3–4, 5–6). Built-in tasks show under IB Rubric Library or their class. |
| 8 | Rubric Editor | Partly. Loads with no console errors; classes down the side; cells are text boxes; typing saves to the panel. **Finding 1** (lost update). |
| 9 | Paste a Table and Share File | Parser handled an HTML table with bold text and an empty cell. Share File round trip passed ([report-04](report-04-update-data-safety.md)). |
| 10 | Look | Dark mode and 320 px are tidy; the Class box shows "📚 IB Rubric" cut off at 320 px (the picker still opens). No console errors. |

## Findings

### 1. The Rubric Editor can overwrite a change made in the side panel

- **Severity:** Should fix · **Confidence:** Certain (reproduced)
- **Where:** `extension/editor.js`: `save()` and the `chrome.storage.onChanged` listener (it sets `pendingReload` while a text box has focus). The side panel has the same pattern, so it works both ways.
- **Evidence:** Open the Rubric Editor and the side panel. In the panel, star a comment (storage then holds 1 star). Click into a cell in the editor (focus stays in its text box) and type. After the editor's save (350 ms later) storage holds **0 stars**: the editor still had its old copy of the bank and wrote all of it back. The editor does notice the other change and plans to reload, but only after the box loses focus, and its next keystroke saves the old copy first. Typing in the editor first and then starring in the panel is fine.
- **Suggested fix:** Before the editor writes, check whether the stored bank is newer than its copy (compare `updatedAt` with `lastWrite`); if so, reload first (or merge the changed comment into the stored bank). Better: save one change at a time (change this comment) instead of the whole bank, in the editor and the panel.

### 2. Switching MYP 3 / MYP 5 silently drops the picks

- **Severity:** Idea · **Confidence:** Certain
- **Where:** `setYear()` in `sidepanel.js`.
- **Evidence:** With Ai 3–4 picked, pressing MYP 5 leaves 0 picks and no message. The two years have different comments, so this is logical, but someone who changes year to peek at the other wording loses a long selection.
- **Suggested fix:** Keep the same strand and level picked and swap in the other year's comment, or show a toast with Undo.

### 3. Picks and the open rubric are lost when updating

- **Severity:** Should fix · **Confidence:** Likely
- **Where / Evidence / Fix:** [report-04](report-04-update-data-safety.md), Finding 2.

### 4. The keyboard needs one click first, but the hint doesn't say so

- **Severity:** Idea · **Confidence:** Likely
- **Where:** the "Keyboard: 1–8 pick a level…" line on Rubrics and the Setup hint; the changelog for 1.2.0 says "Click the panel once first so it hears the keys".
- **Suggested fix:** Add "Click the panel first" to the line the first time, or move focus to the panel when it opens (if Chrome allows it).

### 5. The Rubric Editor does not lay out in a narrow window

- **Severity:** Idea · **Confidence:** Worth a look
- **Where:** `editor.css` / `editor.html`.
- **Evidence:** At a 420 px wide window the eight level boxes overlap each other (a click on the first box was blocked by the eighth). At 1280 px it is fine. The editor is a full browser page, so this only matters if it is opened in a small window or a split screen.
- **Suggested fix:** Let the grid scroll sideways or wrap below about 800 px.

### 6. Pasting a table replaces a criterion's comments without a way back in the dialog

- **Severity:** Worth a look (not tested through the dialog)
- **Where:** `RT.applyTable()` calls `RT.removeCriterion()` when the criterion already exists, which deletes its comments.
- **Evidence:** Read from code only. The panel takes an undo snapshot first (`pasteTable()` calls `remember()`), so Undo in the toast works; the Rubric Editor has ⌘Z. I couldn't check the dialog warns the teacher in words.
- **Suggested fix:** Make sure the paste dialog says "This replaces the comments in Criterion C".

## Questions for the Builder

1. Should the year switch keep picks (Finding 2)?
2. Is the editor meant to be used while the side panel is open and being changed? If so, Finding 1 matters more.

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
| 1 | Confirmed, fixed in 1.2.2 | Read the code: the editor writes its whole stale bank. It now re-reads the stored bank before saving and keeps the panel's stars and star order. |
| 2 | Later (Needs Mike; default: not doing) | Year switch drops picks because the comments differ per year. |
| 3 | Confirmed, fixed in 1.2.2 | Same as report 04 #2. |
| 4 | Confirmed, fixed in 1.2.2 | The keyboard line and the site now say to click the panel first. |
| 5 | Later | Editor in a narrow window; it is a full-page tool. |
| 6 | Rejected | The paste dialog already says "A criterion with the same name is replaced by the table", and Undo works. |
>>>>>>> origin/main
