# MVP Feedback

**MVP Feedback** is a free Chrome add-on for marking, made by [Mike Poirier](https://mvpoirier.github.io/): your IB comment bank down the side of Chrome, with rubric toggles for MYP and DP. Click a comment and it goes in at your cursor, such as a Google Docs comment, ManageBac or Toddle. It isn't on the Chrome Web Store, so you install it from a folder. Espanso Helper is the workshop for writing, organising and exporting comments; MVP Feedback is the marking tool, and it can also run on its own.

- **Install (once):** in the [Espanso Helper web app](https://mvpoirier.github.io/espanso-helper/), click **Get MVP Feedback for Chrome** (bottom of the sidebar), then **Download MVP Feedback (.zip)**. Your current bank goes inside the download (built in your browser, never uploaded), so MVP Feedback opens with your comments ready. Unzip it and move the **MVP Feedback** folder somewhere it can stay, such as Documents. In Chrome go to `chrome://extensions`, turn on **Developer mode** (top right), click **Load unpacked** and choose that folder. Pin the icon from the puzzle-piece menu. If the web app has no bank of yours yet, MVP Feedback opens with Mike's comment bank built in (`extension/mvp_espanso.yaml`: MYP Sciences with MYP 3 / MYP 5, DP IA, General and Y9 U2 Lab Design).
- **Open it:** click the icon, or press ⌘⇧E. There are three tabs: Comments, Rubrics and Setup. It reopens on the tab you last used.
- **Comments:** search (⌘K), click a comment to insert it, ✎ to edit, ⧉ to copy. **★ Favourites** is a group pinned at the top; star any comment to add it. Groups fold open and shut, and so does each criterion inside a group. Rubric grid comments (ones with a strand and level, such as the MYP starters and coded DP IA comments) stay out of Comments and live in Rubrics; **Setup → Also show rubric grid comments in Comments** brings them back. Drag the ⋮⋮ handle to reorder comments, move them to another group, reorder favourites, or reorder whole groups. **+ Add** makes a new comment or group; a group's ⋯ menu renames it, edits its criteria, sets up its rubric grid or deletes it (with Undo). Shortcuts (triggers) aren't shown: they stay with Espanso.
- **Rubrics:** pick a rubric (for example MYP Sciences, with the MYP 3 / MYP 5 switch, or DP Internal Assessment, whose grid MVP Feedback sets up by itself from codes such as `D1M` at the start of your comments: strand D1, level 🟢 M) and a criterion, then tap a level on each strand to turn its comment on; tap again to turn it off. An empty cell shows **+** to write its comment, and ✎ beside a comment that's on edits it. **Task rubrics** (📋 in the dropdown) are rubrics for one task, with a column per mark: **Y9 U2 Lab Design** (MYP 3, Criterion B, marks 1–8) comes built in. The ⋯ menu beside the dropdown duplicates a rubric for a new task (or makes a task rubric from MYP Sciences), edits its rows and columns, renames it or deletes it. Task rubrics stay out of the Comments tab. The comments you turned on gather at the bottom: **Insert** puts them in, with an empty line between each, **Copy** copies them, and **✕ Clear** turns them all off. Toggles clear after Insert (you can change this in Setup).
- **Setup:** **Export Backup (.json)** keeps everything (groups, order, stars, grids). **Export for Espanso (.yml)** gives a file Espanso and the Espanso Helper web app can read (comments written in MVP Feedback get a shortcut like `\mvp1`). **Import** takes a backup or a .yml and asks **Merge (Keep Mine)** or **Replace All**. Also: rubric grids, settings, and Sites Allowed to Insert.
- **Where Insert works:** ManageBac, Toddle, and boxes in Google Docs such as comments. Add other sites under **Setup → Sites Allowed to Insert**. Anywhere else, or if a box refuses, the comment is copied and MVP Feedback tells you to press ⌘V. In the body of a Google Doc it copies.
- **Update it:** download again, replace the files in your MVP Feedback folder, and click the reload arrow on MVP Feedback at `chrome://extensions`. Your comments, order and stars in MVP Feedback are kept. If the download carries a newer bank (from the web app, or a newer built-in bank), the Setup tab offers to merge it in, replace yours, or ignore it.
- **Privacy:** MVP Feedback keeps your comments in Chrome on your Mac. Nothing is uploaded.

## Files

- `extension/`: MVP Feedback itself (load this folder, or the unzipped download, in Chrome). Its own copy of [js-yaml](https://github.com/nodeca/js-yaml) 4.1.0 (MIT) is in `extension/vendor/`.
- `extension/feedback-core.js`: shared rubric grid rules (grids, years, ordering, level lines). The Espanso Helper web app has its own copy; keep the two the same.
- `extension/task-rubrics.js`: built-in task rubrics (Y9 U2 Lab Design, MYP 3 Criterion B). The Espanso Helper web app has its own copy; keep the two the same.
- `downloads/mvp-feedback.zip`: MVP Feedback zipped with no comments in it. The web app's download button fetches it and adds the teacher's bank in the browser. Rebuild it with `sh tools/zip-extension.sh` whenever `extension/` changes.

## Versions

What changed in each version is in [CHANGELOG.md](CHANGELOG.md) and on the [Releases](https://github.com/mvpoirier/mvp-feedback/releases) page, where each version's zip is kept. In MVP Feedback, **Setup → What's New** shows the notes for the version you have, and the Setup tab shows a dot after an update.

To release a new version: bump `version` in `extension/manifest.json`, add its section at the top of `CHANGELOG.md`, run `sh tools/zip-extension.sh`, and merge to `main`. GitHub then tags it (for example `v1.0.3`) and publishes the release with the zip attached. `tools/check-release.sh` (run on every pull request) makes sure the zip and changelog match the version.

## History

MVP Feedback started as the Chrome side panel inside [Espanso Helper](https://github.com/mvpoirier/espanso-helper) (PRs #11 to #22 there), was called MVPraise in versions 1.0 and 1.0.1, and moved to this repo as version 1.0.2 on 3 December 2026. Versions 1.0.2 and later keep the same extension ID, so comments, order and stars carry over.

Made by [Mike Poirier](https://mvpoirier.github.io/).
