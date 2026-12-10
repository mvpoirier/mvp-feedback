# Brief 05: Keyboard Marking and the 1.2.x Side Panel

**Suggested reviewer:** needs Chrome · **Effort:** High · **Run with:** Neon High · Opus 5.5 High · **Branch:** `review/05-keyboard-marking` · **Output:** `docs/review/report-05-keyboard-marking.md` · **Version to review:** `main` (1.2.1, or newer if released)

## Goal

Playtest, in real Chrome, what 1.2.0 and 1.2.1 added and nobody has tried by hand: keyboard marking on Rubrics, Text Size, and the tidied Comments tab. Find keys that do nothing, lose focus or fight with the page.

## Context

- `CHANGELOG.md` (1.2.1, 1.2.0), `README.md` (Keyboard marking, Setup).
- `extension/sidepanel.js` (`rubricKey`, the `keydown` handlers near `#q`), `extension/sidepanel.css`, `extension/editor.js`.
- Decided by Mike, not bugs: the Feedback list stays separate (no Add to Feedback, no typed line); task rubrics stay out of the Comments tab; every MVP rubric stays published.
- Another thread is fixing the start-up race, Y9 U2 Criterion C, editor star overwrite, share file validation and site text for 1.2.2. Report those only if you see something new.

## Tasks

1. **Keys, MYP:** click the panel once, then use 1 to 8 on each strand: it should pick that level, the band for odd keys such as 5 (5–6) where the grid uses bands, and move to the next strand. Try ↑ ↓ ← →, 0 to clear, ⌘Return to insert. Do it on MYP 3 and MYP 5, on a task rubric with two criteria, and on the last strand (does it stop or wrap?).
2. **Keys, DP IA:** D, R and M on DP Internal Assessment. Try both lower and upper case.
3. **Focus traps:** do the keys fire while typing in the search box, the Rubric Editor, an edit field, or the Feedback list? They must not. Does Tab still move through the page, and is the highlighted strand visible in dark mode and at Large text?
4. **Panel focus:** the panel must be clicked once to hear keys. Is that clear to a new user? What happens after Insert, after switching tabs, and after the panel loses focus to the page?
5. **Text Size:** switch Small, Medium and Large in Setup. Check Comments, Rubrics, the Feedback bar, the Rubric Editor and the hover preview for clipping, overlap and unreadable buttons; check it is kept after reload.
6. **Comments tab:** group counts such as (24 · 64 in Rubrics), the Empty Groups line, always-visible Edit, Copy and star. Check drag reorder (never tested), folding, and search.
7. **Console:** watch the side panel and editor consoles throughout.

## Out of Scope

- Permissions and privacy (brief 01), wording (brief 03), data survival (brief 04).
- Rewriting code: describe fixes in words.

## Tools Needed

Chrome with `extension/` loaded unpacked, a bank (the built-in one is fine), a Google Doc open for the Insert check. If a tool is missing, do the rest and say so.

## Output

`docs/review/report-05-keyboard-marking.md` following `docs/review/TEMPLATE-report.md`. Screenshots in `docs/review/shots/05/`.

## Done When

- Every task is answered ("no findings" counts) or marked not possible with the reason.
- Every finding has evidence and a severity.
- The report is in a pull request on `review/05-keyboard-marking` and the queue row says **Done (PR #n)**.
