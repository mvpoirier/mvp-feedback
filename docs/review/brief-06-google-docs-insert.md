# Brief 06: Insert in Real Google Docs and ManageBac

**Suggested reviewer:** needs Chrome and a Google account · **Effort:** High · **Run with:** Neon High · Opus 5.5 High · **Branch:** `review/06-google-docs-insert` · **Output:** `docs/review/report-06-google-docs-insert.md` · **Version to review:** `main`

## Goal

Mike's main use is putting feedback into Google Doc comments. Insert has only been checked against test pages. Find where it works, where it quietly falls back to Copy, and where it does something wrong.

## Context

- `README.md` ("Where Insert works"), `extension/insert.js`, `extension/content/`, `extension/background.js`, `extension/manifest.json` (host permissions), `extension/sidepanel.js` (`insert`, Sites Allowed to Insert).
- Documented behaviour: works in ManageBac, Toddle and boxes in Google Docs such as comments; in the body of a Google Doc it copies and tells the user to press ⌘V.
- Decided by Mike, not bugs: no tracking or uploads; comments never leave the browser.

## Tasks

1. **Google Docs comment box:** in a test doc, open a comment (⌘⌥M), put the cursor in it and use Insert from Comments (one comment) and from Rubrics (several, with an empty line between each). Check text, line breaks, emoji and a comment with `\` in it, and the cursor afterwards.
2. **Reply and edit boxes:** try a reply to a comment, editing an existing comment, and a suggestion-mode comment.
3. **Document body and other boxes:** confirm the fall-back to Copy and its message are clear and correct in the body, in the Title, and in a Google Docs find box.
4. **Focus loss:** click the side panel, then Insert: does the comment box keep its text and cursor? What if the box was closed?
5. **Other sites:** try Insert on Google Classroom comments, Gmail compose, and a site not on the allowed list (it should ask or copy, and say so). Add the site under Setup and retry.
6. **Mac and keyboard:** with ⌘Return from Rubrics (keyboard marking) as well as the button. Note anything different on a Mac.
7. **Privacy:** in the extension's network panel, confirm Insert makes no requests, and that permissions asked match the README.
8. **Console:** note errors from the page console and the side panel.

## Out of Scope

- Rubric content and wording. Rewriting code: describe fixes in words.

## Tools Needed

Chrome with `extension/` loaded unpacked, a Google account with a test doc (use only your own test text, never real student work). If a tool is missing, do the rest and say so.

## Output

`docs/review/report-06-google-docs-insert.md` following `docs/review/TEMPLATE-report.md`. Screenshots in `docs/review/shots/06/`.

## Done When

- Every task is answered ("no findings" counts) or marked not possible with the reason.
- Every finding has evidence and a severity.
- The report is in a pull request on `review/06-google-docs-insert` and the queue row says **Done (PR #n)**.
