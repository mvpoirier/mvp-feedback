# Idea: Show Empty Cells in a Rubric
Status: Built (1.6.0)
From: Claude · Date: 2026-12-28
Area: Rubrics

## The problem or chance
An empty cell in a task rubric is only noticed when marking reaches it.

## The idea
Each criterion tab in the Rubric Editor shows how many cells are still empty, such as “C · 1 to 8 · 3 empty”, and a click goes to the first one.

## Why it should help
A new task rubric can be checked before marking starts.

## Claude's check
Fits the rules. Small to medium: `render` and `grid` in `editor.js`. Suggestion: Later, unless Mike builds many task rubrics by hand.

## Decision
Mike chose "All four" (29 Dec 2026). Built in 1.6.0.
