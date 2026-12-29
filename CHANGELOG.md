# Changelog

What changed in each version of MVP Feedback. The newest version is at the top.
From 1.0.3 on, each version also has a [GitHub Release](https://github.com/mvpoirier/mvp-feedback/releases) with its zip.

<!-- To release: bump "version" in extension/manifest.json, add a "## X.Y.Z (YYYY-MM-DD)" section here
     with "- " lines, run sh tools/zip-extension.sh and merge to main. The release is made for you.
     The Setup tab's What's New shows the "- " lines of the installed version. -->

## 1.7.0 (2026-12-29)

- New: **Backup Reminder**. When your last backup is more than two weeks old and your bank has changed since, a **Time for a Backup** card shows at the top of Setup, with a dot on the Setup tab. It says how long ago the backup was and how many comments you added or changed. **Export Backup Now** saves one; **Remind Me in a Week** hides the card for seven days.
- Choose Weekly, Every 2 Weeks or Never under Setup → Settings → Backup Reminder. A new install is never asked.

## 1.6.1 (2026-12-29)

- Fixed: in the Rubric Editor, clicking a criterion, + Add Criterion or Remove straight after emptying a cell did nothing. The click now works the first time.
- Fixed: on a short or narrow panel, the heading switch left little room for the Feedback list and its label was cut off. It now sits at the end of the list.
- Fixed: a criterion named only with a letter, such as “B”, gets the heading “Criterion B”, and one such as “X-ray skills” keeps its own name.
- Fixed: with rubric comments shown in Comments, a search now lists the year you have on first there too.

## 1.6.0 (2026-12-29)

- New: Start Each Criterion With a Heading. Open the Feedback list in Rubrics (or go to Setup) and turn it on, and Copy and Insert put a line such as “Criterion B (Inquiring and designing)” above each criterion's comments. It starts off.
- Search now finds a comment by its shortcut, such as \m5aiii12, with or without the backslash.
- Search now covers MYP 3 and MYP 5 together. The year you have on comes first, and each result shows its year.
- The Rubric Editor puts built-in rubrics under MVP Rubrics and your own under My Rubrics, like the task menu in the side panel.
- The Rubric Editor shows how many cells are empty in each criterion. Click the count, or Go to First Empty Cell, to fill the first one.

## 1.5.3 (2026-12-29)

- Fixed: putting a backup on a new computer lost the order of your favourites. They now come back in the order you had them.
- Fixed: merging a backup or file left out a comment when the same wording was in it twice, such as “Not yet shown.” in several cells of a rubric, or one comment kept in two groups. Each place now comes across, and merging the same file again still adds nothing twice.
- Fixed: loading a backup or an earlier copy made in versions 1.2.3 to 1.2.6 could leave the Y11 U2 rubric empty, with its comments under “Other”. They now go into their cells.

## 1.5.2 (2026-12-29)

- Fixed: Undo after deleting a comment, a task or a group, or after Replace All, now also brings back the rubric levels you had picked.
- Fixed: the See All Versions link in Setup was almost unreadable in dark mode.

## 1.5.1 (2026-12-28)

- Fixed: merging a file could hide rubric comments when a task in it had different marks from yours. Your marks stay, and every comment now shows.
- Fixed: a comment's criterion could not be set to (none), and changing the criterion put its year, strand and level back.
- Fixed: Export for Espanso could make a file Espanso can't read when a group name or tag held invisible characters from pasted text, and two groups with the same shortcut and comment swapped places when the file was imported again.
- Fixed: in the Rubric Editor, emptying a cell and clicking the next one lost your place, so you had to click twice.
- Fixed: a web address you were typing in Setup could disappear after a minute.
- Messages such as “Give the task a name” show clearly at the top while a box is open, instead of dimmed behind it.
- Deleting a task in the Rubric Editor now keeps an earlier copy of your bank too, and saving Edit Group has an Undo.
- Space inserts a comment you moved to with Tab, the same as Enter.
- The date in backup file names is now your own date.

## 1.5.0 (2026-12-24)

- Rubrics: ✎ in Feedback now lets you reword a comment **Just This Time**, for one student. Your bank stays the same. The rewording is never saved: it is forgotten when you Clear, Copy, Insert or close the panel. **Edit My Bank…** in the same box changes the comment for good.

## 1.4.0 (2026-12-24)

- Fixed: merging a backup could leave a duplicated task rubric empty, because its comments had the same wording as the original. Every cell now comes across. If you merged a backup before and a copied task is empty, merge that backup again.
- Fixed: merging a file no longer brings back an empty copy of a group you renamed, or a second copy of a built-in task you renamed.
- New: **Earlier Copies…** under Setup → Your Bank. MVP Feedback keeps a copy of your bank before the first change of each day, and before a merge, a Replace All or deleting a group, so you can go back.
- Setup shows when you last exported a backup.
- If Chrome can't save a change, MVP Feedback now tells you.
- On Windows and Chromebooks, shortcuts are shown and work with Ctrl instead of ⌘.
- A backup file with a few damaged entries now imports the rest.

## 1.3.0 (2026-12-24)

- Search also finds rubric comments: while you search, two tabs show how many matches are in Comments and in Rubrics, and each rubric match shows its strand and level.
- Comments: point at a comment and use ↑ ↓ to move it, as well as dragging. Favourites too.
- Comments: group names are never cut off, with their counts on a second line.
- Rubrics: keyboard shortcuts moved behind a ⌨ button, which shows the keys for the rubric you're on (D, R and M for the DP Internal Assessment).
- Rubrics: a long task name shows in full under the menu, and the menu no longer repeats the year.
- Text Size now applies to the Rubric Editor too, and long criterion names and the Copy and Insert buttons have more room at Large.
- Fixed: comments in the Rubric Editor could be cut off after you changed the window's width.
- Fixed: cancelling New Task Rubric, Add Criterion or Paste a Table no longer uses up an Undo.

## 1.2.7 (2026-12-24)

- Fixed: with the side panel and the Rubric Editor both open, a change in one could wipe out a change in the other. Both are now kept.
- Fixed: on a new install, Y11 U2 Physics Criteria D was empty and its comments sat in a group called Other. They move back into the rubric once, with any edits you made.
- Fixed: renaming a grid's levels, strands or years in Setup → Rubric Grids emptied its cells. Comments now move to the new name, MVP Feedback warns you before any would drop out of the grid, and there's an Undo.
- Fixed: when Insert had to copy instead, Auto-Clear turned off your picks with no Undo. Undo is there now.
- Fixed: renaming a rubric, or moving a comment to another strand, while levels were picked could leave hidden picks and put two comments for one strand into Feedback.
- Fixed: renaming a general rubric such as MYP Sciences in the side panel cut its task rubrics off from it.
- Fixed: closing the Rubric Editor straight after typing could lose the last words.
- Messages on the Rubrics tab sit above the Feedback bar instead of covering it.
- Setup's import button is now **Import File…**, because it also takes backups and .yml files.

## 1.2.6 (2026-12-17)

- Insert is back on the Rubrics tab, next to Copy, and ⌘Return inserts again. The **Auto-Clear** switch now applies to both: after a Copy or an Insert it turns off your picks, ready for the next student, and Undo brings them back.

## 1.2.5 (2026-12-16)

- The Insert button is gone from the Rubrics tab. Copy is now the main button, and a new **Auto-Clear** switch beside it (on by default) turns off your picks after each Copy, ready for the next student. Undo brings them back. ⌘Return now copies. If you had turned off "Clear rubric toggles after Insert", Auto-Clear starts off too.
- Y11 U2 Physics Criteria D, strand Div (documenting sources and the research outline): all eight marks have new wording. Banks that still have the old Div comments get the new ones once; any you edited yourself are kept.

## 1.2.4 (2026-12-11)

- Y11 U2 Physics Criteria D Research Project now has strand Dii (social implications of the safety feature, marks 1–8), written from the task sheet. It is added once to banks that already have the task, between Di and Diii.

## 1.2.3 (2026-12-11)

- New task rubric: Y11 U2 Physics Criteria D Research Project (MYP 5, strands Di, Diii and Div, marks 1–8, from Mike's Vehicle Safety comments). It appears under Y11 Science, and is added once to banks you already have.

## 1.2.2 (2026-12-10)

- Fixed: updating could skip Criterion C in Y9 U2 Lab Design, lose the level buttons you had picked, or leave a new install without Y9 U2. If you are on 1.2.1 and it is missing, it is added once now.
- Fixed: the Rubric Editor could undo a star you had just added in the side panel.
- A damaged shared rubric file now says it can't be read and adds nothing, instead of leaving half a task behind.
- Import is now "Import a Shared Rubric…" and tasks are "New Task Rubric" everywhere. The keyboard line says to click the panel once first.
- The backup hint says what the backup keeps. Behind the scenes: the unused plain-http site permission is gone.

## 1.2.1 (2026-12-10)

- Y9 U2 Lab Design now has Criterion C (strands i to v, marks 1 to 8), from Mike Poirier's task-specific clarifications. If you already have Y9 U2 Lab Design, Criterion C is added to it once, by itself. If you had already made your own Criterion C there, only its empty cells are filled, so your wording stays.
- Rubric Library is now called IB Rubric Library, and it is always first in the Class list (and at the top of the Rubric Editor's side list).
- Click ⋯ again to close its menu.
- DP Internal Assessment (and MYP Sciences) show in the IB Rubric Library again if your copy had lost its rubric grid. It's rebuilt once from the D1D-style codes in your comments, and your comments aren't changed.

## 1.2.0 (2026-12-10)

- Mark from the keyboard on Rubrics: press a number to pick that level on the highlighted strand (5 picks mark 5, or the band 5–6), and it moves on to the next strand. ↑ and ↓ move between strands, ← and → between criteria, 0 clears a strand, and ⌘Return inserts. On DP Internal Assessment, press D, R or M. Click the panel once first so it hears the keys.
- Text Size in Setup → Settings: Small, Medium or Large for the whole side panel.
- Comments: a group's count now also says how many of its comments are in the Rubrics tab, such as (24 · 64 in Rubrics), so nothing looks missing.
- Comments: groups with no comments fold away under an Empty Groups line at the bottom. Tap it to see them.
- Comments: ✎ Edit, ⧉ Copy and the ☆ star are always on show, not only when the mouse is over a comment.

## 1.1.0 (2026-12-08)

- Classes: on Rubrics, pick a Class (such as Y9 Science), then a Task. Y9 U2 Lab Design is in Y9 Science. General rubrics such as MYP Sciences and DP Internal Assessment are under Rubric Library.
- Tasks can have more than one criterion. Tap + beside the criterion buttons to add one, such as Criterion C to Y9 U2 Lab Design: copy the general MYP 3 or MYP 5 comments, start blank with marks 1 to 8, or copy it from another task.
- Each criterion keeps its own marks, so Criterion B can use marks 1 to 8 while Criterion C uses 1–2 to 7–8.
- New Task Rubric (in the ⋯ menu): give it a name and a class, pick what it's based on and which criteria it has.
- New Rubric Editor: a full page with your classes down the side. Click any cell to write or change its comment, add, rename, move or remove strands, change a criterion's marks, and rename, duplicate or delete tasks and classes. Open it from the ⋯ menu or Setup.
- Paste a Table: copy a rubric table from Google Docs, Sheets or Word and paste it in as a new task or as a criterion.
- Share File: save a task rubric as a file for a colleague. They add it with Setup → Import File, and it always comes in as a new task.

## 1.0.9 (2026-12-05)

- On Rubrics, the rubric menu now has an MVP Rubrics group for Mike Poirier's built-in rubrics (MYP Sciences, DP Internal Assessment and every task rubric that comes with MVP Feedback), and a My Rubrics group for the ones you make or duplicate.

## 1.0.8 (2026-12-04)

- On Rubrics, Feedback now folds into one slim bar above Clear, Copy and Insert, so it never covers the strands. The bar shows how many comments you picked, which strands, and the mark hint. Tap it to open the full list, and tap again to fold it.
- Hover over a level button to preview its comment in a strip just above the Feedback bar. The strip never covers the button you're pointing at, and it goes away when you move off.

## 1.0.7 (2026-12-04)

- Rubrics is now the first tab, and MVP Feedback opens on it the first time. After that it still reopens on the tab you used last.
- On Rubrics, the level buttons sit beside each strand name and no longer move when you pick a level. The comments you pick collect in a Feedback list at the bottom, where ✎ edits a comment and ✕ takes it out.
- The Feedback list groups comments by criterion and shows a best-fit mark hint, such as "about 5", from the strand levels you picked. You still decide the mark.
- MVP Feedback remembers the rubric and criterion you had open, and the levels you picked, even if you close the panel. They stay until you Clear or Insert.
- ✕ Clear now offers Undo for a few seconds.

## 1.0.6 (2026-12-04)

- Comment bank updated: the MYP Criterion A i 1–2 comment was in the bank twice with the same words, once for MYP 3 and once for MYP 5. There is now one copy, set to Both, so it still shows in the MYP 3 and MYP 5 grids. Its shortcut is \m3ai12 (\m5ai12 is gone).

## 1.0.5 (2026-12-04)

- MVP Feedback now remembers which tab you were on. Close and reopen the side panel and it comes back to Comments, Rubrics or Setup, wherever you left it.
- Copy and Insert on the Rubrics tab put an empty line between each strand comment, so each one reads as its own paragraph.

## 1.0.4 (2026-12-03)

- Mike's comment bank now comes built in: 222 comments, with the MYP Sciences grid (MYP 3 and MYP 5), DP IA and the Y9 U2 Lab Design task rubric. A new or empty MVP Feedback opens with them ready.
- When a later version brings a newer bank, Setup offers Merge (Keep Mine), Replace All or Ignore, so your stars and edits are never wiped without asking.
- A bank added by the Espanso Helper web app's download still comes first.
- Updates to the built-in bank are always merged in, so comments and task rubrics already shipped are never lost.

## 1.0.3 (2026-12-03)

- What's New in Setup shows what changed in the version you have, with a link to every version.
- After an update, the Setup tab shows a dot until you open it.

## 1.0.2 (2026-12-03)

- MVPraise is now called MVP Feedback and has its own home: github.com/mvpoirier/mvp-feedback.
- Same extension ID, so your comments, order and stars carry over from MVPraise.
- The Espanso Helper web app's Get MVP Feedback for Chrome button downloads it from the new site.

## 1.0.1 (2026-12-03)

- Rubrics: a Clear button beside Copy and Insert turns off every toggle at once.

## 1.0.0 (2026-12-03)

- First version, as MVPraise: Mike Poirier's IB Comment Bank in Chrome's side panel.
- Comments: Favourites pinned on top, folding groups and criteria, drag to reorder, add, edit and delete comments and groups, click to Insert.
- Rubrics: tap a level for each strand to turn its comment on, then Copy or Insert. MYP Sciences with MYP 3 and MYP 5, the DP IA grid from codes such as D1M, and task rubrics such as Y9 U2 Lab Design.
- Setup: backup and Espanso export, import with Merge or Replace All, rubric grid editor, settings and sites.
- The Espanso Helper web app's download puts your bank inside, built in your browser and never uploaded.
