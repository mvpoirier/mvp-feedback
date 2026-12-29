# Idea: Search by Shortcut and Across Years
Status: Built (1.6.0)
From: Claude · Date: 2026-12-28
Area: Comments

## The problem or chance
Typing a shortcut such as `\m5aiii12` finds nothing, and a search only covers the year that is switched on, so an MYP 3 comment seems to be missing while MYP 5 is on.

## The idea
Search also matches shortcuts, and shows matches from the other year with a small year label.

## Why it should help
Teachers who also use Espanso know their shortcuts, and a comment that exists is always found.

## Claude's check
Fits the rules. Small: `matchesSearch`, `rubricHits` and `commentHits`. Shortcuts were left out of view on purpose, so they would only be matched, not shown. Suggestion: Accept.

## Decision
Mike chose "All four" (29 Dec 2026). Built in 1.6.0.
