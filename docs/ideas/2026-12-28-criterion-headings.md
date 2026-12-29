# Idea: Criterion Headings in the Feedback Text
Status: Built (1.6.0)
From: Claude · Date: 2026-12-28
Area: Rubrics

## The problem or chance
When you pick levels in two criteria, Copy and Insert join every comment with a blank line, so the student can't see where Criterion B ends and Criterion C begins.

## The idea
A switch in Setup, off by default: **Start Each Criterion With a Heading**. The text would then read:

> Criterion B (Inquiring and designing)
> 🔍 Bi 5: …
>
> Criterion C (Processing and evaluating)
> 📊 Ci 6: …

A second choice could add the best-fit mark, but only as a mark the teacher sets.

## Why it should help
Several criteria in one Google Doc comment become easier to read, with nothing changed for anyone who leaves it off.

## Claude's check
Fits the rules. Small: `rubricText` in `sidepanel.js`; the wording helper `FB.levelLine` already exists. Low risk while it is off by default. Suggestion: Accept.

## Decision
Mike chose "All four" (29 Dec 2026). Built in 1.6.0.
