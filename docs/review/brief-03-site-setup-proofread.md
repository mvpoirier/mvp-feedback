# Brief 03: Site and Setup Proofread

## Goal

Proofread every word a teacher reads about MVP Feedback: the website, the README, the changelog (shown as What's New) and the side panel's own text, for accuracy, plain language and Title Case.

## Context

- `index.html`, `site/page.css`, `site/page.js` and `site/screens/` (the website, https://mvpoirier.github.io/mvp-feedback/).
- `README.md`, `CHANGELOG.md`.
- `extension/sidepanel.html`, `extension/sidepanel.js`, `extension/editor.html`, `extension/editor.js` (all visible strings, tooltips, messages and toasts).
- Rules in `AGENTS.md`: Title Case for headings and buttons, plain language, any credit to Mike Poirier links to https://mvpoirier.github.io/.

## Tasks

1. List every heading, button, label, tooltip and message that is not in Title Case (headings and buttons) or is unclear to a non-programmer.
2. Check every claim on the site and in the README against what the extension does now (version 1.1.0): tabs, install and update steps, sites it works on, privacy.
3. Check the screenshots in `site/screens/` still match the current panel.
4. Check spelling is consistent (UK: favourites, programmes, organise) and names are used the same way everywhere (MVP Feedback, Espanso Helper, Setup, Rubrics).
5. Check every link works and every credit to Mike Poirier links to https://mvpoirier.github.io/.

## Out of Scope

- Code changes, layout redesign, the IB rubric wording.

## Tools Needed

A browser. Chrome with the unpacked extension helps for task 2 and 3.

## Output

`docs/review/report-03-site-setup-proofread.md`, using `TEMPLATE-report.md`, with a table of Where / Current text / Suggested text / Why / Severity.

## Done When

The report covers all 5 tasks, and the queue row says **Done (PR #n)**.
