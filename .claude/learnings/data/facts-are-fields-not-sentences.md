# State facts as data fields, not inside sentences

## The situation

The companion's Schedule (a day-by-day checklist for Persona 3 Reload) is a
list of human-readable items:

```
4/18|E|Story event → Fool 1
```

Several features need facts buried in that text: the Social tab needs the
rank a line sets (a Social Link is a bond tied to one Arcana, with ranks 1 to
10), and locks need to know which line unlocks a Persona.

## What was built

The code pulls the facts out of the sentences with patterns. From
`src/js/line_kinds.js`:

```js
this.#rankUp = new RegExp(`→ (${arcanas}) (\\d+)`);
```

and from the lock code, which finds the line where an Arcana reaches rank 10:

```js
const it = findIt(new RegExp(`→ ${a} 10(?!\\d)`));
```

It worked with no change to the data, which was written for people to read.

## What it costs

The wording becomes a format. Reword a line, and a fact silently vanishes:
`findIt` returns `undefined` when nothing matches, and the code carries on.
A reader can't see from the data which words are load-bearing.

This lesson was recorded from an inventory of the codebase; the repo doesn't
show a specific break it caused.

## The better answer

Give each fact a field of its own in the data, beside the text people read,
so the text can be reworded freely. Where a pattern must stay for now, a
pattern that finds nothing should fail the build loudly, never yield an empty
answer. Neither is built yet for ranks at the time of writing; see
`put-the-answer-in-the-data.md` for the wider lesson.

## When it doesn't apply

Classifying text for display (which tag or colour a line gets) can match
patterns cheaply, because a miss shows up on screen. The lesson is for facts
other features depend on.
