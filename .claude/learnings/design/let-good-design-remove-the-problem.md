# Let good design remove the problem

When the fix you're about to write is a guard, an id scheme or a special
case, stop and ask what design would make the problem not exist. A problem
that needs a patch is often the design telling you it's wrong. Patched, the
bad design stays, and the next problem it causes needs another patch.

The owner, on two fixes proposed here: "the issue was with a poor overall
design you were trying to ram a solution into", and "A better design would
allow this to fall out cleanly and naturally. This problem is exposing a bad
design".

## What it looks like: references made once, values derived

His example, for this Persona 3 Reload companion. A Social Link is a bond
with a character, tied to one Arcana and ranked 1 to 10, and its rank rises
as the player checks off entries on the Schedule, a day-by-day checklist of
the game's year. How should the page know a link's rank? "That will probably
be a query on all of the schedule objects which reference that, and a derived
value when any of them changes. Then it is setup at the start to watch for
the things that reference it."

So when the data loads, each Social Link is handed the schedule entries that
raise it, and its rank is a Svelte `$derived` over those entries. The sketch
is in `../foundation/build-with-a-framework-from-the-start.md`, under
"Capturing values instead of recalculating them".

He added: "persona could be similar too -- especially if there is an easy way
to link underlying data." A Persona that unlocks at a point on the Schedule
gets the same shape. A sketch, not built here:

```js
export class Persona {
  unlocked = $derived(this.progress.isCheckedOff(this.unlockedBy));

  constructor(name, unlockedBy, progress) {
    this.name = name;
    this.unlockedBy = unlockedBy;
    this.progress = progress;
  }
}
```

`unlockedBy` is the schedule entry itself, found once when the data loads.
If the data names an entry that doesn't exist, loading fails there, loudly,
before the page draws anything.

## What happened here: two patches

### Ids from position

Each checklist item's id was built from where it sat in the schedule file:
month, day, time slot, and its position within that slot.

```js
this.id = `${day.month}-${day.day}-${slot}-${index}`;
```

Insert or remove an item in a slot, and every later item there gets a new
id, so saved checkoffs slide onto the wrong items. The fix proposed here was
to give every item a stable id, from a formula written in the data.

That answered the wrong question. The ids carried so much because everything
pointed at items by them, or by their wording: unlock conditions, a Persona's
link to the day it unlocks, the ranks. In a design where those are object
references made once at load, an id is only needed where something outlives
the page: the saved checkoffs.

That part is real. A save has to name what it's for, across page loads and
edits to the data, so schedule entries still need ids that don't move. The
owner's words on them: "they should follow a clear formula such that they
could be knowable and/or deterministic", and "The checklist IDs are
important for this game because of how many things need to be completed in
sequence. but this might not be universal." Once the design is right, that's
a small, contained job instead of the thing every feature leans on.

### A lock that opened when its condition went missing

A Persona's unlock condition was found by matching the wording of a schedule
item, such as `→ Fool 10`:

```js
const it = findIt(new RegExp(`→ ${a} 10(?!\\d)`));
GATES[p] = { it, why: `${a} rank 10` /* ... */ };
```

and the lock was open when its item wasn't found:

```js
const gateOpen = (g) =>
  !g ||
  !g.it ||
  ((state.done.has(g.it.id) || (PT.dateK || 0) >= g.it.day.key) &&
    (!g.after || progK() >= g.after));
```

Reword the item, and the Persona silently showed as available, and fusion
plans offered it. The fix proposed here was "a lock that can't find its
condition stays locked": flip the default. That is another guard. With
the lock holding the entry it waits for, found and checked when the data
loads, there is no "condition not found" left for the default to decide.

## Noticing the drift

A fix that keeps two things in step: an id and a position, a pattern and the
wording it matches. A default for "not found". Special cases collecting
around one feature. An id that encodes where something sits. When you catch
yourself writing one, describe the design that would make it unnecessary,
and bring that to the owner alongside, or instead of, the patch.

## Where it stops

Some problems survive any design; the saved checkoffs above are one. A bug in
a good design gets a plain fix. The lesson is to ask the question before the
patch, not to redesign whenever something breaks.

Related: `find-the-real-problem-first.md` asks the same thing at the level of
one function; `../foundation/do-not-build-on-a-weak-foundation.md` is about
noticing that the design underneath is weak at all.
