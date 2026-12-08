# Brief 02: Rubrics Tab Playtest

## Goal

Play the Rubrics tab as a teacher marking a stack of MYP and DP work, and report anything broken, slow or confusing, especially the changes in 1.0.5 to 1.1.0 (classes, tasks with several criteria, the Rubric Editor).

## Context

- `CHANGELOG.md` (1.1.0: classes and the Rubric Library, tasks with several criteria and marks per criterion, New Task Rubric, the full-page Rubric Editor, Paste a Table, Share File; 1.0.5 to 1.0.9: the MVP Rubrics and My Rubrics groups in the rubric menu, Rubrics first, the Feedback list, the folded Feedback bar, the hover preview, the remembered rubric, one MYP A i 1–2 comment for both years).
- `extension/sidepanel.html`, `sidepanel.js`, `sidepanel.css`, `editor.html`, `editor.js`, `editor.css`, `rubric-tools.js`, `feedback-core.js`, `task-rubrics.js`; Mike's bank `extension/mvp_espanso.yaml`.
- Mike marks mostly in Google Docs comments. MYP 3 is Year 9; MYP 5 is Years 10–11. Task rubrics (such as Y9 U2 Lab Design) are strands × marks with emoji codes.

## Tasks

1. **MYP:** with the MYP 3 / MYP 5 switch, pick levels for each strand of each criterion. Check the right comment appears for each level and year, the best-fit mark hint makes sense, and nothing moves under the pointer.
2. **DP and task rubrics:** do the same with the DP IA grid and the Y9 U2 Lab Design task rubric.
3. **Feedback list:** fold and open the Feedback bar, edit (✎) and remove (✕) picks, reorder if possible, then Copy, Insert and Clear (with Undo). Check the order and spacing of the text that goes into a Doc comment.
4. **Hover preview:** check the preview strip near the top and bottom of the panel, at narrow and wide panel widths, and that it never hides the button being pointed at.
5. **Remembered state:** close and reopen the panel, switch tabs and restart Chrome. Is the open rubric, criterion and picks kept until Clear or Insert, as the changelog says?
6. **Speed and keyboard:** mark 10 pieces of work in a row. Count clicks per student, and note anything that slows marking. Try Tab, Enter, Escape.
7. **Classes and tasks:** pick a Class, then a Task (Y9 U2 Lab Design is in Y9 Science; MYP Sciences and DP Internal Assessment are in the Rubric Library). Within each, Mike's built-in rubrics are grouped as **MVP Rubrics** and the teacher's own as **My Rubrics**. Make a New Task Rubric, add Criterion C to Y9 U2 Lab Design (copy MYP comments, blank 1–8, or from another task), and check each criterion keeps its own marks and best-fit hint.
8. **Rubric Editor:** open it from ⋯ and from Setup. Write and change cells, add, rename, move and remove strands, change a criterion's marks, and rename, duplicate and delete tasks and classes. Do the side panel and editor stay in step? Is anything lost with Undo or after a reload?
9. **Paste a Table and Share File:** paste a rubric table from Google Docs, Sheets and Word (as a new task and as a criterion); export a task as a share file and import it in another profile. It should always come in as a new task, with nothing of the teacher's overwritten.
10. **Look:** dark mode, long comments, Title Case on headings and buttons.

## Out of Scope

- Permissions, privacy and install (brief 01).
- Changing the IB rubric wording.
- Rewriting the code. Describe fixes in words; ideas go in `docs/ideas/`.

## Tools Needed

Chrome on a desktop with the unpacked extension, a test Google Doc to comment on.

## Output

`docs/review/report-02-rubrics-playtest.md`, using `TEMPLATE-report.md`. Ideas as files in `docs/ideas/`.

## Done When

The report covers all 10 tasks, and the queue row says **Done (PR #n)**.
