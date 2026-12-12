# Report 03: Site and Setup Proofread

- **Brief:** [brief-03-site-setup-proofread.md](brief-03-site-setup-proofread.md)
- **Model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`) · **Effort:** Medium · **Date:** 2026-12-10
- **Version reviewed:** `main` at 1.2.1 (the brief says 1.1.0)

## What I Checked

- Read `index.html`, `README.md`, `CHANGELOG.md`, `site/page.js`, and every button, heading, label, tooltip, menu item and message in `sidepanel.html`, `sidepanel.js`, `editor.html`, `editor.js` and `rubric-tools.js` (searched for string literals and read the Setup, Rubrics and menu code).
- Opened the six screenshots in `site/screens/` (`rubrics-light`, `setup-light`) and compared them with the panel running 1.2.1. Compared the file dates with the last change to `sidepanel.js`/`sidepanel.css`.
- Spelling search for US forms (organize, favorite, color, program, customize).
- Ran the extension in Chromium to check what the panel actually shows (Setup text, Rubrics tab, keyboard hint, Rubric Editor).

## Could Not Check

- The live site (cloud sessions can't reach `github.io`; the proxy refused it), so links to `mvpoirier.github.io` were read, not clicked. `github.com/mvpoirier/*` links returned 200. `github.com/nodeca/js-yaml` returned 403 to the proxy (probably the proxy, not the page).
- `site/page.css` and how the page looks; I only proofread words.
- Screens not opened: the dark versions, `comments-*`, `editor-*` (their dates match 1.2.0, after the Comments and editor changes).

## Findings

Table of Where / Current text / Suggested text / Why / Severity.

| # | Where | Current text | Suggested text | Why | Severity |
|---|---|---|---|---|---|
| 1 | `site/screens/rubrics-light.jpg` and `-dark.jpg` (How to Use, hero) | Y9 U2 Lab Design shown with only criterion **B** and a dashed **+** | Remake with `node tools/screens.js`: it now has **B** and **C** | 1.2.1 ships Criterion C in Y9 U2. The text says "+ adds one, such as Criterion C", which no longer matches what a teacher sees (they already have C). | Should fix |
| 2 | `index.html`, Rubrics card | "…such as Y9 U2 Lab Design, with as many criteria as you need. **+** adds one, such as Criterion C." | "…such as Y9 U2 Lab Design, which has Criteria B and C. **+** adds another." | Same reason | Should fix |
| 3 | `index.html`, Rubric Editor tag | "New in 1.1" | Remove it, or "Since 1.1" | The site is at 1.2.1 and the tag will always go stale | Idea |
| 4 | `index.html` hero and meta description, `README.md` line 1 | "Chrome add-on" | "Chrome extension" | The page itself says `chrome://extensions` and Load unpacked; Chrome calls them extensions and "add-on" is Firefox's word | Idea |
| 5 | `index.html` Setup card | Lists Import a backup or .yml only | Add "**Import File…** also adds a task rubric a colleague shared with Share File" | The Rubric Editor card says Share File gives a colleague a copy but never says how they add it (the README and Setup do) | Should fix |
| 6 | `index.html` Rubrics card, Keyboard marking | "press a number to pick a level…" | add "Click the panel once first so it hears the keys." | The changelog says it; the site and the panel's own hint don't | Idea |
| 7 | `index.html` static fallback | `Version 1.0.5 · 4 Dec 2026` and the 1.0.5 notes in What's New | Keep as is (JS replaces them) or update on release | If `site/page.js` can't load, the page shows 1.0.5 | Idea |
| 8 | Setup (panel) vs Rubric Editor | Panel: "Import File…" / editor: "+ Import a Shared Rubric…" | One name, for example "Import a Shared Rubric…" in both | Same action, two names | Should fix |
| 9 | Panel menu vs editor | Panel: "New Task Rubric From This…"; editor: "New Task From This" and "+ New Task"; panel: "New Task Rubric…" | "New Task Rubric" everywhere | The same thing is called Task and Task Rubric | Should fix |
| 10 | Rubric Editor header buttons | Both "New Task Rubric" and "Paste a Table" at the top, and "+ Paste a Table…" in the side list | Keep one set | Duplicated buttons on one screen | Idea |
| 11 | Feedback list tooltip (panel) | "Take this comment out" (✕ in the Feedback list), site says "✕ takes it out" | "Remove this comment" | Plainer; matches "Remove" used elsewhere | Idea |
| 12 | `extension/background.js` console message | "Espanso Helper: could not register extra sites" | "MVP Feedback: …" | Old name (console only) | Idea |
| 13 | `CHANGELOG.md` 1.2.1 | "…from Mike Poirier's task-specific clarifications" | Link the name, or say "from Mike's…" | AGENTS.md: any credit to Mike Poirier links to https://mvpoirier.github.io/. The changelog is shown as plain text in What's New, so a link isn't possible there; the manifest description has the same. Probably an accepted exception | Idea |
| 14 | `CHANGELOG.md` 1.1.0 | "General rubrics … are under Rubric Library." | Leave (history) | Renamed IB Rubric Library in 1.2.1; old entries are a record | None |
| 15 | Setup, Your Bank hint | "The backup keeps everything: groups, order, stars and rubric grids." | "…groups, order, stars, grids, classes and tasks." | Settings, allowed sites and picks aren't in it (see report 04) | Idea |
| 16 | Panel, Setup → Settings labels | "Add a space after each inserted comment" etc. (sentence case) | Keep | Switch labels, not headings or buttons, so sentence case is fine | None |
| 17 | `index.html` | "…comes with Mike's comment bank built in" (also README) | Fine | Plain mention, not a credit | None |

## Task Notes

1. **Title Case:** Headings and buttons I read are in Title Case ("Install It Once", "How to Use It", "Export Backup (.json)", "Merge (Keep Mine)", "Open the Rubric Editor", "Duplicate for a New Task", "Rename or Edit Criteria"). Exceptions are in the table: none are strict failures. Menu items for editing a class use "Rename Class", "Delete this class" (tooltip, sentence case, fine).
2. **Claims against 1.2.1:** Tabs, install and update steps, sites (Google Docs comments, ManageBac, Toddle, sites added in Setup), Text Size, Empty Groups, keyboard marking and the Mac-only privacy line all match the code. The update line "Your comments, order and stars are kept" is true in my tests, but see [report 04](report-04-update-data-safety.md): picks can be lost and Criterion C may not arrive.
3. **Screenshots:** `rubrics-*` show a state from before 1.2.1 (Finding 1). `setup-*` are dated 9 Dec, before Text Size and the other 1.2.0 Setup changes, but the part shown (top of Setup) still matches the panel. Worth remaking all with the next release.
4. **Spelling and names:** UK spelling is used everywhere I looked (favourites, programmes, organise). "Color" only appears in CSS. Names (MVP Feedback, Espanso Helper, Setup, Rubrics, Rubric Editor, IB Rubric Library) are consistent except the task/task rubric and import naming in the table.
5. **Links:** All Mike Poirier credits I found link to https://mvpoirier.github.io/ (site footer, Setup credit, README footer, exported `.yml` header). Links to `github.com/mvpoirier/*` returned 200. `mvpoirier.github.io` pages could not be fetched from here.

## Questions for the Builder

1. Should the website's Google Fonts request stay? The site says "no tracking" about the extension, and it is true, but the page itself asks Google for fonts.

<<<<<<< HEAD
## Builder's Check (Filled In by the Builder)

| # | Verdict | Reason |
|---|---|---|
| 1–17 | | |
=======
## Builder's Check (Filled In by the Builder, 10 Dec 2026)

| # | Verdict | Reason |
|---|---|---|
| 1 | Confirmed, fixed in 1.2.2 | Screenshots remade; Y9 U2 shows B and C. |
| 2 | Confirmed, fixed | Rubrics card says Y9 U2 has B and C. |
| 3 | Confirmed, fixed | "New in 1.1" removed. |
| 4 | Confirmed, fixed | "Chrome extension" on the site and README. |
| 5 | Confirmed, fixed | Setup card mentions Import a Shared Rubric. |
| 6 | Confirmed, fixed | Site and panel say to click the panel first. |
| 7 | Not doing | The script replaces it. |
| 8 | Confirmed, fixed | "Import a Shared Rubric…" in the panel and the editor. |
| 9 | Confirmed, fixed | "New Task Rubric" everywhere. |
| 10 | Not doing | Both entry points are handy. |
| 11 | Confirmed, fixed | "Remove this comment"; site says "✕ removes it". |
| 12 | Confirmed, fixed | Console text now says MVP Feedback. |
| 13 | Rejected | The changelog is plain text, so a link cannot be shown there. |
| 14 | Rejected | History stays as written. |
| 15 | Confirmed, fixed | Same as report 04 #5. |
| 16–17 | Rejected | Already fine. |

Answer to the question: the Google Fonts request stays for now (Needs Mike if he wants it gone).
>>>>>>> origin/main
