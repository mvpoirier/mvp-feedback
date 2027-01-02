# AGENTS.md: Shared Rules for Every AI Agent

Every AI agent working in this repo reads this file first, whatever model or tool it is.

## The Project

**MVP Feedback**: a Chrome side panel extension (Manifest V3) with an IB comment bank for student feedback, MYP rubrics and DP rubrics. Tabs: Comments, Rubrics, Setup. Source is `extension/`; the download is `downloads/mvp-feedback.zip`. Not on the Chrome Web Store: teachers load it unpacked. Site: https://mvpoirier.github.io/mvp-feedback/ (GitHub Pages from `main`).

The sister app [Espanso Helper](https://github.com/mvpoirier/espanso-helper) (https://mvpoirier.github.io/espanso-helper/) is where comments are written and organised. Its **Get MVP Feedback for Chrome** button fetches `downloads/mvp-feedback.zip` from this site and adds the teacher's bank as `seed-bank.json` in the browser. `extension/feedback-core.js` is shared with the web app, which keeps its own copy at its repo root: when you change it, tell Mike the web app's copy needs the same change. Task-specific rubrics (`extension/task-rubrics.js`, such as Y9 U2 Lab Design) are for MVP Feedback only (Mike, 10 Dec 2026); the web app leaves them out. Keep the zip's path and its `MVP Feedback/` folder name, which the web app relies on. The web app also reads https://mvpoirier.github.io/mvp-feedback/extension/mvp_espanso.yaml, so keep that path.

**Owner:** Mike Poirier (teacher). He decides what goes in. Keep replies short and in plain language. Where things stand: `docs/handoff.md`.

## Roles

The **prompt decides the role, not the model**.

| Role | Does | Read next |
|---|---|---|
| **Builder** | Plans with Mike, changes the code, runs the checks, merges and releases. Writes reviewer briefs, keeps the queue and checks every reviewer finding. Only one builder at a time. | `CLAUDE.md` |
| **Reviewer** | Audits, playtests, reviews layouts and code, drafts ideas and content. Never changes the product. | `REVIEWER.md`, then `docs/review/QUEUE.md` |

## Mike's Hard Rules

- **Ask first, then wait for "go".** Before changing code, content, config, the repo or anything published: summarise the plan, ask for any last feedback, and start only after Mike says "start" or "go". Reading, research and review notes need no "go".
- **Ask questions as multiple-choice pop-ups** where your tool has them (recommended option first).
- **Agree the checks** before building (none, quick or full), suggesting one.
- **Mike's feedback comes first.** Feedback from anyone else is checked and proposed to Mike, never built unasked.
- **Title Case** for headings and buttons.
- **Original content only.**
- **Never paste, print, commit or ask for passwords, tokens, keys or access codes.** (The manifest `key` is a public key that fixes the extension ID; never change or remove it.)
- **Privacy:** comments never leave the browser. No tracking, analytics or uploads.
- **Never commit anyone's real comment bank** (`extension/seed-bank.json` is git-ignored). The one exception, by Mike's choice (3 Dec 2026): his own bank, `extension/mvp_espanso.yaml`, ships built in. The Espanso Helper web app loads it from this site too.
- Any credit to Mike Poirier links to https://mvpoirier.github.io/.
- Keep `README.md` up to date with user-visible changes.

## Checks

No build step. `node tools/test.js` runs the browser checks on the real extension (about 15 seconds; needs Playwright). Add a check there when you fix a bug. For anything it does not cover, load `extension/` in Chrome (`chrome://extensions`, Developer mode, Load unpacked), then try Comments, Rubrics and Setup, including import, export and Insert in a Google Doc comment. Check the side panel's console for errors.

**Prove every bug fix.** Add a test for the bug. Run it without the fix and see it fail because of that bug, not because of a crash or a typo. Then run it with the fix and see it pass. With several fixes, take them out one at a time. Record both results under **Fix Proof** in the pull request. If a test can't show the bug, write why, and how you saw the bug before the fix and saw it gone after.

## Branches and Files

- Reviewers: `review/NN-<topic>`, and write only in `docs/review/` and `docs/ideas/`.
- **Pushing to `main` updates the site and the download**, so only the builder merges to `main`, after Mike's "go".
- Review work lives in `docs/review/`: `QUEUE.md`, the builder's `brief-NN-<name>.md`, and reviewers' `report-NN-<name>.md` or `draft-NN-<name>.md`.
- Ideas live in `docs/ideas/`: one file per idea, with the template and an index of every idea and its status in `docs/ideas/README.md`. Anyone may add one; the builder checks it and Mike decides.

## Saving Tokens

Mike is on the $20 Pro plan, and its limit is shared by every repo (Mike, 2 Jan 2027):
- Build on Sonnet at medium effort; usage log lines and small doc edits at low; tiny chores on Haiku. No extra high or max unless Mike asks. Names without a number mean the latest version.
- Offer Opus only for: the plan and hardest core of a new 3D feature, sim or big design (Sonnet does the rest); a bug Sonnet has failed twice; changes to saved data, sign-in or database rules; final checks on hard physics questions. Ask first, and say when a task used Opus. No Fable: Pro bills it as extra.
- Gemini does the reviews. Claude reviews only when Mike asks for that review.
- One thread at a time, small fixes together, no overnight audits or big review rounds unless Mike asks.
- Never read a big built or data file whole (over about 20 KB, such as a built page or JSON data): use `grep`, `head` or a line range.
- Start a fresh thread after a break, after two or three releases, or once a thread gets long, with a short hand-off note.

## Usage Log

When a Claude thread's work in this repo ends (task done, PR merged or thread resolved), add one line to `docs/usage-log.md`: date, thread title, model, effort, cost at API prices and the weekly-limit flag, all read from the session's own details. Commit it with the last change, or on its own; it needs no "go". Workflow HQ rolls these logs up to show cost per repo and suggest savings (Mike, 6 Dec 2026).

## Your Role

Your prompt tells you your role. A reviewer follows REVIEWER.md. Only the Claude session Mike is building with is the builder and follows CLAUDE.md; every code change comes back to that session. With no role given, act as a reviewer.
