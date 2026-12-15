# A lock that can't find its condition stays locked

## The situation

The companion hides Personas the player can't get yet (see
`no-spoilers-by-default.md`). Many unlock at a point on the Schedule (a
day-by-day checklist): a Social Link reaching rank 10 (a Social Link is a
bond tied to one Arcana, a Persona's suit), the end of a character's side
story, reaching a floor of the game's dungeon. The code finds that point by
matching the wording of a Schedule line, such as `→ Fool 10`, and treats the
Persona as locked until that line is checked off.

## What is built

From `src/js/app.js`, the gate is found by text:

```js
const it = findIt(new RegExp(`→ ${a} 10(?!\\d)`));
GATES[p] = { it, why: `${a} rank 10` /* ... */ };
```

and is open when its line wasn't found:

```js
const gateOpen = (g) =>
  !g ||
  !g.it ||
  ((state.done.has(g.it.id) || (PT.dateK || 0) >= g.it.day.key) &&
    (!g.after || progK() >= g.after));
```

`findIt` returns `undefined` when nothing matches. So if a line is reworded
and the pattern misses, `gateOpen` returns true and the Persona silently
shows as unlocked. This is still true on main at the time of writing.

## Why it matters

Failing open is wrong in two ways at once for this tool: the page shows a
Persona the player can't get yet, which is a spoiler, and the fusion
planner offers plans that use it. Nothing tells anyone the data broke.
Failing closed keeps it hidden and can say why ("unlock condition not
found"), which someone will notice and fix.

## Where the lesson came from

It was found by reading the first version's code in an inventory, not from a
reported bug; no case is known where it actually showed something early.

## The better answer

A lock whose condition can't be found stays locked and says so. Better
still, the build fails when a gate's line can't be found (see
`../data/facts-are-fields-not-sentences.md`), or the gate names its line by
a stable id instead of wording (see
`../data/stable-ids-for-what-progress-points-at.md`). Not built yet.

## When it applies

Any gate in a game tool: unlocks, quest prerequisites, area access. Where a
missing condition would only hide something harmless, failing closed is
still the safer default.
