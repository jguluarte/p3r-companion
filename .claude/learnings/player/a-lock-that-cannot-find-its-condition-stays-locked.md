# A lock that can't find its condition stays locked

## The situation

The companion hides Personas the player can't get yet (see
`no-spoilers-by-default.md`). Some unlock when a Social Link reaches rank 10
(a Social Link is a bond tied to one Arcana, a Persona's suit). The code
finds the Schedule line where that happens by matching its text, and treats
the Persona as locked until that line is checked off.

## What is built

From `src/js/app.js`:

```js
const it = findIt(new RegExp(`→ ${a} 10(?!\\d)`));
GATES[p] = { it, why: `${a} rank 10` /* ... */ };
```

and in `lockOf`, the gate applies only when the line was found:

```js
else if (g && g.it && !gateOpen(g))
  r = { why: g.why /* ... */ };
```

If the pattern matches nothing (the line was reworded, say), `it` is
`undefined`, the gate is skipped, and the Persona shows as available. The
lock fails open, silently.

## Why it matters

Failing open shows a Persona the player can't get yet, which is a spoiler
and a wrong answer at once, and nothing tells anyone the data broke. Failing
closed keeps it hidden and can say why ("unlock condition not found"), which
someone will notice and fix.

## The better answer

A lock whose condition can't be found stays locked and says so; better
still, the build fails when a gate's line can't be found (see
`../data/facts-are-fields-not-sentences.md`). Not built yet at the time of
writing. This lesson was recorded from an inventory of the codebase, not
from a reported bug.

## When it applies

Any gate in a game tool: unlocks, quest prerequisites, area access. Where a
missing condition would only hide something harmless, failing closed is
still the safer default.
