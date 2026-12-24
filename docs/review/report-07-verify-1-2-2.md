# Report 07: Verify the 1.2.2 Fixes and the 1.2.3 and 1.2.4 Rubric

- **Brief:** [brief-07-verify-1-2-2.md](brief-07-verify-1-2-2.md)
- **Model:** Gemini (Antigravity) · **Effort:** High · **Date:** 2026-12-15
- **Version reviewed:** `main` at `55b9c15` (`1.2.4`), compared against tag `v1.2.1`

## What I Checked

- Read `CHANGELOG.md` (1.2.1–1.2.4), `README.md`, `extension/manifest.json`, `extension/task-rubrics.js`, `extension/rubric-tools.js`, `extension/sidepanel.js`, and `extension/editor.js`.
- Ran Chromium (`xvfb-run`) with persistent profiles keeping extension ID `lhjepalgmkbnnbkpijnljbmheocpoedh`:
  1. **Task 1 (Upgrade `v1.2.1` → `1.2.4` and fresh `1.2.4` install):** Extracted `v1.2.1:downloads/mvp-feedback.zip`, loaded `1.2.1`, seeded a bank with `Y9 U2 Lab Design` missing `Criterion C` (while `tasksAdded` already marked `C` done), one starred comment, and one active rubric pick, then upgraded the same profile in place to `main` (`1.2.4`). Confirmed `Y9 U2 Lab Design` gained `Criterion C` once (40 comments), `Y11 U2 Physics Criteria D Research Project` was added with all 32 comments, stars and picks survived, and a second reload duplicated nothing. On a fresh `1.2.4` install, `Y9 U2 Lab Design` (`B` and `C`) is present, **but `Y11 U2` has 0 comments (see Finding 1)**.
  2. **Task 2 (Star vs Rubric Editor):** Opened `sidepanel.html` and `editor.html` together, starred a comment in Comments while typing and undoing in the Rubric Editor: the star and `favOrder` survived every debounced save and Undo.
  3. **Task 3 (Share import and wording):** Imported three damaged files (non-array `criteria`, non-object entry in `comments`, malformed JSON) — all failed cleanly (`"This rubric file can't be read, so nothing was added."` / `"Couldn't import: This .json file couldn't be read."`) and left counts unchanged (`293` comments, `8` groups). Exported a valid task via `Share File` and imported it — added cleanly as `"Y9 U2 Lab Design (2)"` under `Y9 Science`. Checked all occurrences of `"Import a Shared Rubric…"` and `"New Task Rubric"` across `extension/`, `index.html`, and `README.md` (see Finding 2).
  4. **Task 4 (`Y11 U2 Physics Criteria D Research Project`):** Audited `extension/task-rubrics.js:495-717` and verified in the UI that strands `Di`, `Dii`, `Diii`, `Div` appear in order with marks `1`–`8` and sensible MYP 5 physics research wording. Simulated a `1.2.3 → 1.2.4` upgrade (with `Di`, `Diii`, `Div` already present and `Dii` missing) and confirmed `Dii` (8 comments) was inserted between `Di` and `Diii` once and did not duplicate on reload.
  5. **Task 5 (`manifest.json`):** Verified no `http://` permission (`optional_host_permissions` is `["https://*/*"]`, no `host_permissions`) and confirmed `key` SHA-256 matches `v1.2.1:extension/manifest.json`.
  6. **Task 6 (Regression):** Tested Comments, Rubrics, Setup, `.json` backup export, `.yml` Espanso export, `.yml` Merge import, and Copy/Insert fallback. Zero uncaught JS or page errors (expected `net::ERR_FILE_NOT_FOUND` only for absent optional `seed-bank.json` and build-time `CHANGELOG.md` in unpacked `extension/`).

## Could Not Check

- Live Insert into an external `https://` page such as Google Docs or ManageBac (covered by Brief 06; here Insert fallback to Copy was verified).

## Findings

### 1. Fresh `1.2.4` install leaves `Y11 U2 Physics Criteria D Research Project` empty (`0` comments) and puts all 32 comments in `Other`

- **Severity:** Must fix
- **Confidence:** Certain
- **Where:** `extension/mvp_espanso.yaml:3, 758-822` and `extension/sidepanel.js:892-895, 951, 1252`
- **Evidence:** On a fresh install of `1.2.4`, opening `Y11 Science → Y11 U2 Physics Criteria D Research Project` shows all 32 cells as empty `+` buttons (`y11_comments: 0`), while the Comments tab shows an unexpected **`Other (32)`** group containing all 32 `\y11u2*` comments. Running Node + Python checks against `extension/mvp_espanso.yaml` confirms why:
  - All 32 Y11 comments start with the surrogate-pair emoji `🌍`.
  - Line 3 (`# comment-bank-meta:`) keyed them using Python's single-code-point `ord()` hash (e.g. `\y11u2di1#1drq4wx`), whereas JavaScript's `metaKey()` (`sidepanel.js:893`) hashes UTF-16 code units with `charCodeAt()` (`\y11u2di1#1y3b7ul`). All 32 of the 293 matches fail lookup in `parseEspanso` (`sidepanel.js:951`).
  - Because lines 758–822 sit under `# ==== Other ====`, `normalise()` puts all 32 unmatched comments into a new `Other` group.
  - Meanwhile, `Y11 U2 Physics Criteria D Research Project` *is* in `meta.programmes`, so `addBuiltInTasks()` (`sidepanel.js:1252`) sees the task already exists and skips adding its 32 comments from `task-rubrics.js`.
- **Suggested fix:** Regenerate `extension/mvp_espanso.yaml` using the app's own JS `toEspansoYaml()` (or compute `metaKey` in UTF-16 code units) and place the 32 `\y11u2*` entries under `# ==== Y11 U2 Physics Criteria D Research Project · D: Reflecting on the impacts of science ====`. Also consider a one-time start-up repair for teachers who already fresh-installed `1.2.4` so their `Other (32)` `\y11u2*` comments move back into `Y11 U2 Physics Criteria D Research Project` (or are filled from `task-rubrics.js` when the task has 0 comments).

### 2. Setup's only import button is now labelled "Import a Shared Rubric…", hiding backup and `.yml` import

- **Severity:** Should fix
- **Confidence:** Certain
- **Where:** `extension/sidepanel.js:819-821` (and `sidepanel.js:216`)
- **Evidence:** `extension/sidepanel.js:819-821` renders card `📥 Import` with description `"From an MVP Feedback backup, an Espanso .yml, or a file exported by the Espanso Helper web app (you choose Merge or Replace next). A task rubric a colleague shared is added as a new task."`, followed by a single button labelled **`Import a Shared Rubric…`** (and `sidepanel.js:216` still points empty banks to `Setup → Import`). A teacher looking to restore a `.json` backup or import an Espanso `.yml` file may think that button is only for shared rubrics.
- **Suggested fix:** Rename the Setup Import button to **`Import File…`** (matching `CHANGELOG.md:49` and covering backups, `.yml`, and shared rubrics) — or add a second button / clearer label such as **`Import Backup, .yml or Shared Rubric…`** while keeping `Import a Shared Rubric…` in the Rubric Editor sidebar if desired.

### 3. Minor wording note in `Y11 U2` Criterion Di (`task-rubrics.js`)

- **Severity:** Idea
- **Confidence:** Likely
- **Where:** `extension/task-rubrics.js:522, 528, 534`
- **Evidence:** In `Y11 U2 Physics Criteria D Research Project`, `Di 1` (`"outlines how the safety feature works..."`) and `Di 2` (`"identifies the problem... Outlines..."`) both use the verb `outlines` instead of starting with `states` at level 1, and `Di 3`/`Di 4` use `summarizes` (`-ize`) while `README.md` uses `-ise`.
- **Suggested fix:** Leave as is if taken verbatim from the Vehicle Safety task sheet; otherwise consider `states` at `Di 1` if teachers prefer distinct command terms across levels 1–2 vs 3–4.

## Questions for the Builder

- None.

## Builder's Check (Filled In by the Builder)

| # | Verdict | Reason |
|---|---|---|
| 1 | Confirmed | Fixed in 1.2.7: bank file corrected, and existing banks repaired once. |
| 2 | Confirmed | Fixed in 1.2.7: now "Import File…". |
| 3 | Rejected | Taken from Mike's task sheet, so the wording stays. |
