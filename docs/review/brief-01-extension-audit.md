# Brief 01: Extension Audit

## Goal

Check MVP Feedback (the Chrome side panel extension in `extension/`) for privacy, permissions, Insert, install and update. Report what is broken, risky or confusing for a teacher.

## Context

- `AGENTS.md` (rules, especially Privacy and the manifest `key`), `README.md`, `CHANGELOG.md`, `docs/handoff.md`.
- `extension/manifest.json`, `background.js`, `insert.js`, `content/focus-tracker.js`, `sidepanel.html`, `sidepanel.js`, `sidepanel.css`, `editor.html`, `editor.js`, `rubric-tools.js`, `feedback-core.js`, `task-rubrics.js`.
- Mike's built-in bank: `extension/mvp_espanso.yaml`. Release tools: `tools/zip-extension.sh`, `tools/check-release.sh`; the download `downloads/mvp-feedback.zip`.
- The Espanso Helper web app (`mvpoirier/espanso-helper`, `downloadMVPFeedback()` in `index.html`) fetches the zip and adds `MVP Feedback/seed-bank.json` in the browser.
- Known and accepted: in the body of a Google Doc, Insert copies instead (direct insert is parked). Insert in Google Docs comments works (Mike tested). No Chrome Web Store (Mike decided).

## Tasks

1. **Permissions:** list every permission, host permission, optional host permission and content script match. Is each one needed? Is any broader than it has to be? How are extra sites added in Setup, and is that permission asked for only when needed?
2. **Privacy:** confirm nothing leaves the computer (no network requests, no remote code, no analytics). Check what `focus-tracker.js` reads on each page and when.
3. **Insert:** load the extension unpacked. On an allowed site (or a test page added in Setup) try an input, a textarea, a rich text box (`contenteditable`) and one inside an iframe. Insert should go to the last box used, at the cursor, and ⌘Z should undo it. Check the messages when no box was selected, when the site isn't allowed, and on a Chrome page such as `chrome://extensions`.
4. **First install with a seed bank:** build a zip with a small `seed-bank.json` (as the web app does) and without one. Check the bank loads once on first install, and that a later update doesn't overwrite the teacher's changes.
5. **Install and update:** follow the install and update steps on the site (`index.html`) and README exactly, from the zip. Is anything unclear for a non-programmer? Does updating (replace the folder's files, reload) keep favourites, order, settings and the open rubric?
6. **Zip and release:** does `downloads/mvp-feedback.zip` match `extension/` and the manifest version? Does `tools/check-release.sh` pass? Is `seed-bank.json` kept out of the zip?
7. **Setup tab:** backup, Espanso export, import with Merge or Replace All, Import File for a shared task rubric, and the newer-bank offer. Check nothing is lost, the exported `.yml` is valid Espanso syntax, and a crafted or damaged share file can't break the bank or run code.

## Out of Scope

- Inserting into the Google Docs document body (parked).
- Chrome Web Store, Windows and other browsers (Mac and Chrome only).
- The Rubrics tab's layout and feel (brief 02).
- Rewriting the code. Describe fixes in words.

## Tools Needed

Chrome on a desktop (a Mac is best for ⌘ shortcuts; say if you used something else), the repository, a Google account for a test Doc if you can.

## Output

`docs/review/report-01-extension-audit.md`, using `TEMPLATE-report.md`.

## Done When

The report covers all 7 tasks (saying which you couldn't do and why), and the queue row says **Done (PR #n)**.
