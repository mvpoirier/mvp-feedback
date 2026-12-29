# Idea: Backup Reminder
Status: Accepted (1.7.0)
From: Claude · Date: 2026-12-29
Area: Data safety

## The problem or chance
The bank lives only in Chrome on one computer. Removing the extension, or losing the computer, loses it unless a backup was exported, and nothing says when the last backup is getting old.

## The idea
When the last backup is older than a time the teacher chooses and the bank has changed since, a **Time for a Backup** card shows at the top of Setup, with a dot on the Setup tab. Buttons: **Export Backup Now** and **Remind Me in a Week**. Setting: Weekly, Every 2 Weeks (the start) or Never.

## Why it should help
One click every couple of weeks keeps a copy outside Chrome. It stays out of the way while marking, and a new install is never asked.

## Claude's check
Fits the rules: nothing leaves the browser, and the reminder is only a card in Setup. Small: `backupDue` and `renderSetup` in `sidepanel.js`.

## Decision
Mike picked it from three mock-ups on 29 Dec 2026. Built as 1.7.0.
