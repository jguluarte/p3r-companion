# Stable ids for anything progress points at

## The situation

The companion saves what the owner has checked off on the Schedule (a
day-by-day checklist for Persona 3 Reload), and links point at items too: a
Persona's page links to the Schedule day it unlocks. Both need a way to name
one item that stays the same as the data is edited.

## What is built

Each checklist item's id is made from where it sits in
`src/schedule.txt`: month, day, time slot and its position in that slot's
row.

```js
this.id = `${day.month}-${day.day}-${slot}-${index}`;
```

So `4/18|E|Story event → Fool 1` gives `4-18-E-0`. The saved progress is a
set of these ids.

## What it risks

`index` is a position. Insert an item at the front of a row and every later
item in that row gets a new id, so a saved check moves to a different item or
is lost. Editing the schedule's data, which happens as sources are corrected,
is exactly what moves positions. This lesson was recorded from an inventory
of the codebase; the repo doesn't record a save lost this way.

## The better answer

Give every item an id from a clear, deterministic formula, written in the
data and never derived from position or wording, so it survives edits. Not
built here at the time of writing; the current ids stay as they are so the
owner's existing save keeps working.

## When it applies

From the first commit of the next tool, for whatever the player's progress
or links point at: checklist entries here, quests, items or map locations in
another game. Data nothing saves or links to doesn't need one.
