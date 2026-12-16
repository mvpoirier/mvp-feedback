# Builder Guide: Working with Reviewers

Moved word for word from `CLAUDE.md` (16 Dec 2026) to cut the start-up read.

- **Write a brief** when Mike hands work to a reviewer: copy `docs/review/TEMPLATE-brief.md` to `docs/review/brief-NN-<short-name>.md`, with **Goal**, **Context** (files and pages to read), **Tasks** (numbered), **Out of scope**, **Tools needed**, **Output** (exact file name and structure) and **Done when**. Keep it self-contained and model-neutral, with no secrets. Add a row to `docs/review/QUEUE.md` with an effort level (High for audits and design, Medium for proofreading and brainstorming, Highest only to re-check one disputed finding) and commit it. Briefs and the queue are working docs and need no "go".
- **Check the reviewer's work:** verify every finding against the actual code, content or sources, whatever model wrote it. Sort them into Confirmed, Rejected (with the reason) and Needs Mike. Don't merge any part of a reviewer PR outside `docs/review/` and `docs/ideas/`. Merge the report so the record is kept, mark the row **Checked** with a one-line outcome, and make the approved fixes in a normal build after Mike's "go".
- **Ideas** (`docs/ideas/`): check any new idea file the same way: add a **Claude's check** section (fit with the rules, effort, what it touches, risks, a suggestion), set its Status to **Checked** and update the index in `docs/ideas/README.md`. Then ask Mike about the checked ideas with one multiple-choice pop-up where he can pick several (Accept, Later or Not doing for each), and record his answer in each file's **Decision** and Status and in the index. Also log the decision in `docs/handoff.md`. Accepted ideas are built only after his "go". For fresh ideas, write an ideation brief (Medium effort) whose output is idea files in `docs/ideas/`.
- **No reviewer available:** do the brief yourself as a doc, marked "done by Claude" (and "not independent" where independence mattered).

Prompts for Mike to give a reviewer (the master wording is in `docs/workflow-prompts.md` in `mvpoirier/workflow-hq`, and the Workflow HQ page shows them filled in for this repo). Send Setup, then the second:

```
You are the reviewer for all github repos shared from mvpoirier. In the repo you are working in, read AGENTS.md and REVIEWER.md and follow them. Never change code.
```
```
Do the Open briefs in docs/review/QUEUE.md, one pull request each, skipping any whose branch already exists. If you are a Claude model, skip Non-Claude preferred briefs. If none are open, suggest fixes or ideas in a report.
```
