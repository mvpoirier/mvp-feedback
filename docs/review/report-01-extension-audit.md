# Report 01: Extension Audit

- **Brief:** [brief-01-extension-audit.md](brief-01-extension-audit.md)
- **Model:** Claude Sonnet 5.5 (`claude-sonnet-5-5`) · **Effort:** Medium (the brief suggests Opus 5.5 High) · **Date:** 2026-12-10
- **Version reviewed:** `main` at 1.2.1 (the brief says 1.1.0)

## What I Checked

- Read `manifest.json`, `background.js`, `insert.js`, `content/focus-tracker.js`, and the import, export, seed, site-permission and update parts of `sidepanel.js` and `rubric-tools.js`. Searched all scripts and CSS for network calls, `eval`, `new Function`, `innerHTML` and remote URLs.
- Ran the unpacked extension in Chromium (headless "new" mode, Linux, not a Mac) with Playwright. Insert was tried on a test page served to `https://docs.google.com/test` by Playwright (an allowed site), with an input, a textarea, a `contenteditable` box, an iframe box, a password box and a read-only box.
- Unzipped `downloads/mvp-feedback.zip`, compared it with `extension/`, ran `sh tools/check-release.sh`, and loaded the unzipped copy.
- Built a hand-made `seed-bank.json` (same shape as the web app's) for the first-install and update checks.
- Setup: backup and restore, Replace All and Merge, share-file import (valid and crafted files). Details and steps are in [report-04](report-04-update-data-safety.md).

## Could Not Check

- A real Google Doc (no Google account or network to `docs.google.com` here), so Insert in a real Docs comment is untested.
- ⌘Z on a Mac (I used Ctrl+Z; the text went in through `execCommand("insertText")`, which Chrome undoes the same way).
- `chrome://extensions` as an Insert target and the Chrome permission prompt for "Allow Site" (a headless browser can't show it).
- Whether the exported `.yml` loads in Espanso itself; I only checked that the file re-imports.
- The live site and the Espanso Helper's real zip download (cloud sessions can't reach `github.io`).

## Results by Task

| # | Task | Result |
|---|---|---|
| 1 | Permissions | Table below. Nothing excessive; two small trims suggested (Findings 3 and 4). |
| 2 | Privacy | Pass. No network calls other than reading the extension's own files (`chrome.runtime.getURL`). No remote code, fonts, analytics or `innerHTML`/`eval`. See notes below. |
| 3 | Insert | Pass for all four box types, undo and the "no box" message. Findings 5 and 6. |
| 4 | First install with a seed bank | The seed loads first and the teacher's later edits are not overwritten. **But the built-in task rubric can go missing: Finding 1.** Without a seed, the built-in yaml loads fine. |
| 5 | Install and update | Steps match the site and README. **Updating loses picks and can skip Criterion C: Finding 2.** Stars, order, settings and edits survived. |
| 6 | Zip and release | Zip matches `extension/` (only `CHANGELOG.md` added, no `seed-bank.json`) and `check-release.sh` passes. Finding 7. |
| 7 | Setup tab | Backup, restore, Merge, Replace All and share-file import work and keep data. Crafted files can't run code, but a damaged one fails badly: Finding 8. |

### Permissions

| Item | Why it is there | Needed? | Notes |
|---|---|---|---|
| `sidePanel` | the panel | Yes | |
| `storage` | the bank and settings | Yes | no `unlimitedStorage`; the built-in bank is about 75 KB, far under the 10 MB limit |
| `scripting` | find and fill the text box | Yes | |
| `clipboardWrite` | Copy | Yes | |
| host: `docs.google.com/*` | Insert and tracker | Yes | also covers Sheets, Slides and Forms |
| host: `*.managebac.com/*`, `*.managebac.cn/*`, `*.toddleapp.com/*` | same | Yes | |
| optional: `https://*/*` and `http://*/*` | "Allow Site" in Setup | `https` yes, `http` **no** | `sitePattern()` only ever builds `https://` patterns (Finding 3) |
| content script `focus-tracker.js`, all frames, `document_start`, `match_about_blank` | remembers the last box | Yes | on the four allowed hosts only, plus any site the teacher adds (registered from `background.js`) |

Extra sites are asked for with `chrome.permissions.request` only when the teacher presses Allow Site, and removed again with Remove.

### Privacy notes

- `focus-tracker.js` listens for `focusin`, `selectionchange`, `keyup` and `mouseup`. It stores a reference to the last text box, its selection range and its start and end offsets **in the page's memory** (`window.__ehTracker`). It reads no typed text and sends nothing. It ignores password boxes and read-only boxes (the type list excludes `password`).
- `insert.js` only runs when the teacher presses Insert, and only on a site the extension already has permission for.
- The links in Setup (GitHub releases, Mike's site) open only when clicked.
- The **website** (`index.html`) loads Google Fonts from `fonts.googleapis.com`. The "nothing is uploaded, no tracking" claim is about the extension and is true; the page itself makes a third-party font request.

### Insert results (test page on an allowed host)

| Box | Result |
|---|---|
| input (cursor at 1) | `a[A]bc`, correct place |
| textarea (cursor at 5) | `hello[B] world`, correct place |
| `contenteditable` (end) | `rich text[C]` |
| `contenteditable` inside an iframe | `in frame[D]` |
| Ctrl+Z after an insert in the textarea | the insert was undone, earlier text kept |
| Nothing clicked yet | `nobox` ("Copied. No text box was selected…") |
| Panel focused, page box blurred | goes to the last box used, as designed |
| localhost (not allowed) | reason `site` (Chrome hides the tab address) |

## Findings

### 1. First install from a web-app download can miss Y9 U2 Lab Design, permanently

- **Severity:** Must fix · **Confidence:** Certain in my setup (3 of 3)
- **Where / Evidence / Fix:** see [report-04](report-04-update-data-safety.md), Findings 1 and 4. Short version: start-up code and a storage-change listener in `sidepanel.js` race, so the built-in task added at first run is thrown away and then marked done.

### 2. Updating can lose Criterion C and the teacher's picks

- **Severity:** Must fix (C) and Should fix (picks) · **Confidence:** Certain in my setup
- **Where / Evidence / Fix:** [report-04](report-04-update-data-safety.md), Findings 1 and 2.

### 3. The unused `http://*/*` optional permission

- **Severity:** Should fix · **Confidence:** Certain
- **Where:** `extension/manifest.json`, `optional_host_permissions`.
- **Evidence:** `sitePattern()` in `sidepanel.js` always returns `https://<host>/*`, so `http://*/*` is never requested. A school intranet on plain `http://` can't be added either.
- **Suggested fix:** Remove `http://*/*` (keeps the permission list honest), or, if plain-http sites should work, make `sitePattern()` keep the protocol the teacher typed.

### 4. Allowing a site gives access to every page and every frame of that host

- **Severity:** Idea · **Confidence:** Certain
- **Where:** `sitePattern()` and `background.js`.
- **Evidence:** The pattern is `https://host/*` and the tracker runs in all frames. That fits the stated purpose and is the narrowest per-host choice Chrome offers. The same applies to the built-in `docs.google.com/*`, which includes Sheets, Slides and Forms, not only Docs.
- **Suggested fix:** None needed. Maybe list in Setup exactly what each allowed site lets MVP Feedback do ("read which box you last clicked, and put a comment there").

### 5. Clicking a password box or other unsupported box, then Insert, puts the comment in the previous box

- **Severity:** Idea · **Confidence:** Certain
- **Where:** `content/focus-tracker.js` (`isEditable`) and `insert.js`.
- **Evidence:** After clicking a text box, then clicking a password box (or a read-only box) and pressing Insert, the toast says "Inserted." and the text appears in the earlier text box, not in the one the teacher just clicked. The password box stayed empty, which is the safe result. Types such as `number` and `date` behave the same.
- **Suggested fix:** Forget the remembered box when the teacher focuses something that isn't a supported text box, so Insert copies and says why. Or leave it and mention it in a help line.

### 6. "Allow This Site" doesn't exist, although `insert.js` says it does

- **Severity:** Idea · **Confidence:** Certain
- **Where:** header comment of `extension/insert.js` ("the panel offers Allow This Site"), `FALLBACK.site` and `insert()` in `sidepanel.js`.
- **Evidence:** On a site that isn't allowed the toast says "To insert directly on this site, add it under Setup" with a **Setup** button. The teacher then has to type the web address. (Chrome keeps the tab address hidden until the site is allowed, so the panel can't read it.)
- **Suggested fix:** Probably leave as it is: the panel can't read the address of a site it isn't allowed on, so a one-click button isn't straightforward. Fix the stale comment in `insert.js`. If Mike wants it easier, the Setup box could be pre-filled when the panel was opened from the toast.

### 7. `check-release.sh` only compares version numbers

- **Severity:** Idea · **Confidence:** Certain
- **Where:** `tools/check-release.sh`.
- **Evidence:** It reads the manifest version from `extension/` and from the zip, then checks the changelog. If a file in `extension/` is edited without a new zip (same version), the check still passes. Today the zip and the folder are identical (I compared every file).
- **Suggested fix:** Also unzip to a temp folder and `diff -r` it against `extension/` (ignoring `CHANGELOG.md` and `seed-bank.json`).

### 8. Damaged files give no message and can half-import

- **Severity:** Should fix · **Confidence:** Certain
- **Where:** `importFile()`, `importShared()`, `RT.addShared()`.
- **Evidence and fix:** [report-04](report-04-update-data-safety.md), Finding 3. No code ran from HTML or `__proto__` content; it is shown as text.

### 9. `background.js` still logs "Espanso Helper:"

- **Severity:** Idea · **Confidence:** Certain
- **Where:** `background.js`, the `console.warn` when extra sites can't be registered.
- **Suggested fix:** "MVP Feedback:". (Old name in a console message only.)

### 10. If a teacher removes a site's permission in Chrome, Setup still lists it

- **Severity:** Idea · **Confidence:** Likely (read from code, not run)
- **Where:** `extraSites` in storage vs `chrome.permissions.contains` in `background.js`.
- **Suggested fix:** On opening Setup, mark sites whose permission is gone ("Not allowed in Chrome now. Allow Again").

## Questions for the Builder

1. Is plain `http://` support wanted for school sites? (Finding 3.)
2. Is it fine that Insert silently goes to the last supported box? (Finding 5.)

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
| 7 | | |
| 8 | | |
| 9 | | |
| 10 | | |
=======
## Builder's Check (Filled In by the Builder, 10 Dec 2026)

| # | Verdict | Reason |
|---|---|---|
| 1 | Confirmed, fixed in 1.2.2 | Same as report 04 #4. |
| 2 | Confirmed, fixed in 1.2.2 | Same as report 04 #1 and #2. |
| 3 | Confirmed, fixed in 1.2.2 | `http://*/*` removed; only https is ever requested. |
| 4 | Not doing | No change needed; fits the purpose. |
| 5 | Needs Mike (default: not doing) | Insert goes to the last supported box. Left as is. |
| 6 | Confirmed (comment only), fixed | Stale comment in `insert.js` corrected. |
| 7 | Confirmed, fixed in 1.2.2 | `check-release.sh` now also compares the zip's files with `extension/`. |
| 8 | Confirmed, fixed in 1.2.2 | Same as report 04 #3. |
| 9 | Confirmed, fixed in 1.2.2 | Now "MVP Feedback:". |
| 10 | Later | Idea: mark allowed sites Chrome has removed. |

Answers: plain `http://` is not wanted (default); Insert behaviour unchanged (default).
>>>>>>> origin/main
