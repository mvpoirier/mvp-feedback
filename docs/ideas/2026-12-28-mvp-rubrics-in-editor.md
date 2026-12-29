# Idea: MVP Rubrics Group in the Rubric Editor
Status: Built (1.6.0)
From: Claude · Date: 2026-12-28
Area: Rubrics

## The problem or chance
The side panel's task menu separates **MVP Rubrics** (built in) from **My Rubrics**, but the Rubric Editor's list mixes them.

## The idea
Under each class in the editor, show the same two small headings when a class has both kinds. No badge.

## Why it should help
It is clear which rubrics are your own before you edit or delete one. It finishes the group Mike asked for on 5 Dec 2026.

## Claude's check
Fits the rules. Small: `renderSide` in `editor.js`, with `isMVPRubric` moved to `rubric-tools.js`. Suggestion: Accept.

## Decision
Mike chose "All four" (29 Dec 2026). Built in 1.6.0.
