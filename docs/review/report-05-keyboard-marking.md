# Report 05: Keyboard Marking and the 1.2.x Side Panel

- **Brief:** [brief-05-keyboard-marking.md](brief-05-keyboard-marking.md)
- **Model:** Gemini (Antigravity) · **Effort:** High · **Date:** 2026-12-15
- **Version reviewed:** `main` at `55b9c15` (extension `1.2.4`)

## What I Checked

- Read `CHANGELOG.md`, `README.md`, `extension/sidepanel.css`, `extension/insert.js`, `extension/editor.css`, and the relevant sections of `extension/sidepanel.js` (`rubricKey`, `keydown`, `applyTextSize`, `showPreview`, `renderList`, drag-and-drop) and `extension/editor.js`.
- Loaded `extension/` unpacked in Chromium under `xvfb-run` (`380 × 800` for `sidepanel.html`, `1280 × 800` for `editor.html`), checking light and dark mode and Small / Medium / Large text sizes across all 7 tasks:
  1. **Keys, MYP:** Tested `MYP Sciences` (`MYP 5` and `MYP 3`, bands `1–2` to `7–8`) and `Y9 U2 Lab Design` (two criteria `B` and `C`, marks `1` to `8`): `1`–`8` pick the level or matching band (`5` → `5–6`) and advance to the next strand; on the last strand it stops without wrapping; `↑`/`↓` move between strands (stopping at ends); `←`/`→` switch criteria and reset to the first strand; `0` clears; `Ctrl+Return` and `Meta+Return` trigger `insertRubric()` (falling back to Copy on pages that cannot take inserts).
  2. **Keys, DP IA:** Tested `d`/`r`/`m` and `D`/`R`/`M` on `DP Internal Assessment` — both lower and upper case pick `🔴 D`, `🟡 R`, `🟢 M` cleanly (and `1`–`3` also work; see Finding 2).
  3. **Focus traps & Dark/Large highlight:** Typed `15d` in Comments `#q` search box, the Comment Edit dialog `<textarea>`, and `editor.html` grid `<textarea>` — `rubricKey` never fired. Opened the Feedback list (`#tray.open`) and pressed `m`, `ArrowDown`, `0` — `rubricKey` stayed disabled. `Tab` stepped cleanly through level buttons, Feedback bar, Clear, Copy, and Insert. Checked `.r-strand.cur` highlight in dark mode at Large text (`docs/review/shots/05/rubrics-dark-large-kb-highlight.png`).
  4. **Panel focus:** Checked the hint `"Click the panel once first so it hears the keys."`; confirmed changing the Class or Task `<select>` re-renders and drops focus back to `body`, so keys work straight away without an extra click; switching tabs (`Comments` focuses `#q`, `Rubrics` keeps focus in panel).
  5. **Text Size:** Switched `Small` (`1×`), `Medium` (`1.12×`), and `Large` (`1.25×`) in Setup and confirmed persistence across reload. Checked Rubrics, top and bottom hover previews (`docs/review/shots/05/rubrics-large-preview.png`, `rubrics-large-preview-bottom.png`), open Feedback list (`feedback-open-large.png`), Comments (`comments-large.png`), New Comment dialog (`dialog-new-comment-large.png`), Setup (`setup-large.png`, `setup-bottom-large.png`), and `editor.html` (`editor-1280.png`).
  6. **Comments tab:** Verified group counts (`General (8)`, `MYP Sciences (24 · 64 in Rubrics)`, `DP Internal Assessment (0 · 30 in Rubrics)`, `Other (32)`), `2 EMPTY GROUPS` fold and empty dropzones (`comments-empty-groups.png`), always-visible `✎`, `⧉`, and `☆` (`opacity: 0.6` resting), mouse drag and DragEvent reordering within `General`, reordering inside `★ Favourites`, dragging a comment into `DP Sciences` empty dropzone, dragging group headers to reorder groups, criterion folding, and search (grips hidden while searching).
  7. **Console:** Zero JS/page errors in `sidepanel.html` and `editor.html` (two expected `net::ERR_FILE_NOT_FOUND` fetches in unpacked dev source for absent `seed-bank.json` and build-time `CHANGELOG.md`).

## Could Not Check

- Real Google Docs tab and native Chrome Side Panel cross-pane focus behavior (checked `sidepanel.html` as a browser tab; whether clicking Insert on a real Google Doc returns focus to the doc or keeps it in Chrome's native side panel could not be observed here).

## Findings

### 1. "Cleared." toast overlaps and blocks the Feedback bar on Rubrics for 8 seconds

- **Severity:** Should fix
- **Confidence:** Certain
- **Where:** `extension/sidepanel.css:164` (`#pRubrics:not([hidden]) ~ #toast`), `extension/sidepanel.js:612, 773-776`
- **Evidence:** Screenshot `docs/review/shots/05/toast-covers-fb-bar.png`. Pressing **✕ Clear** shows `"Cleared. Undo"` for 8 seconds (`action ? 8000 : ...`). On Rubrics, `#toast` sits fixed at `bottom: 58px` with `pointer-events: auto`, which lands directly over `.fb-bar` (`Feedback ▸`). In Playwright, after clearing and immediately picking a new comment (`d`), clicking `.fb-bar` was blocked because `#toast` intercepted pointer events.
- **Suggested fix:** Position `#pRubrics:not([hidden]) ~ #toast` above the folded `#tray` (`bottom: 102px` or dynamically using `#tray`'s height), or hide the `"Cleared."` toast as soon as the teacher makes a new level pick.

### 2. DP Internal Assessment keyboard hint says `1–3` and omits `D`, `R`, `M`

- **Severity:** Should fix
- **Confidence:** Certain
- **Where:** `extension/sidepanel.js:699-700`
- **Evidence:** Screenshot `docs/review/shots/05/rubrics-dark-large-kb-highlight.png` and `toast-covers-fb-bar.png`. On DP Internal Assessment (levels `🔴 D`, `🟡 R`, `🟢 M`), the hint line under the strands reads `Keyboard: 1–3 pick a level · ↑ ↓ strand · ← → criterion · 0 clear · ⌘↩ Insert`. Keys `D`, `R`, and `M` work (both cases), but the hint only mentions `1–3`.
- **Suggested fix:** When a criterion's levels have no numbers and have unique starting letters (such as `D`, `R`, `M`), show `D/R/M` (or `D, R, M`) instead of `1–3` in the keyboard hint.

### 3. `Conclusion` criterion tab touches/overflows its button border at Large text size

- **Severity:** Should fix
- **Confidence:** Certain
- **Where:** `extension/sidepanel.css:101` (`.r-crit`)
- **Evidence:** Screenshot `docs/review/shots/05/rubrics-dark-large-kb-highlight.png` at `380 × 800` with `Text Size: Large`. On DP Internal Assessment, the four criterion tabs share one row (`padding: 6px 0`), and `Conclusion` measures `scrollWidth: 65 > clientWidth: 64`, crowding/clipping slightly against its button edges while `Evaluation` touches its borders too.
- **Suggested fix:** Add small horizontal padding on `.r-crit` (e.g. `padding: 6px 4px`) and allow `.r-crits` to wrap (`flex-wrap: wrap`) or slightly reduce `.r-crit` font size when needed.

### 4. Text Size setting does not scale the Rubric Editor (`editor.html`)

- **Severity:** Idea
- **Confidence:** Certain
- **Where:** `extension/editor.js`, `extension/editor.css`
- **Evidence:** With `Text Size: Large` (`1.25×` zoom) set in Setup, `editor.html` stayed at `zoom: ""` (`13.5px` body font size; `docs/review/shots/05/editor-1280.png`).
- **Suggested fix:** Optionally apply `prefs.textSize` in `editor.js` if teachers expect Large text to carry over to the full-page editor too (otherwise note it is side-panel only).

## Questions for the Builder

- None.

## Builder's Check (Filled In by the Builder)

| # | Verdict | Reason |
|---|---|---|
| 1 | Confirmed | Fixed in 1.2.7: messages sit above the bar. |
| 2 | Confirmed | Planned for 1.3.0. |
| 3 | Confirmed | Overflows by 1 px at Large. Planned for 1.3.0. |
| 4 | Confirmed | Planned for 1.3.0. |
