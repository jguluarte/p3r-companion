# Stable ids for anything progress points at

## The situation

The companion saves what the owner has checked off on the Schedule (a
day-by-day checklist for Persona 3 Reload), and things point at items too: a
Persona's page links to the Schedule day it unlocks, and locks name the line
that opens them. Each needs a name for one item that stays the same as the
data is edited.

## What is built

Each checklist item's id comes from where it sits in `src/schedule.txt`:
month, day, time slot and its position in that slot's row.

```js
this.id = `${day.month}-${day.day}-${slot}-${index}`;
```

So `4/18|E|Story event → Fool 1` gives `4-18-E-0`. The saved progress is a
set of these ids. This form came with the first version, built by another
agent system, and is still the form on main at the time of writing.

## What it risks

`index` is a position. Insert, remove or reorder an item in a row and every
later item in that row gets a new id, so saved checks silently move to the
wrong items. Editing the schedule is the most likely change: most of the
owner's comments on the page ask for schedule changes.

This was found by reading the code in an inventory of the first version. No
save is known to have been lost; PR #34 added lines without shifting any
existing id.

## The better answer

Ids from a clear formula, written in the data, never from position or
wording. The owner's words: "they should follow a clear formula such that
they could be knowable and/or deterministic". Not built yet; moving to it
will mean converting existing saves (see
`../player/version-saved-state-from-the-first-save.md`).

## When it applies

He was careful about how far this reaches: "The checklist IDs are important
for this game because of how many things need to be completed in sequence.
but this might not be universal." So the lesson is for whatever the
player's progress or links point at, which here is checklist entries and in
another game's tool might be quests, items or map locations. Data nothing
saves or links to doesn't need one.
