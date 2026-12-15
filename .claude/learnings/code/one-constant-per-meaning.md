# One constant per meaning

## The situation

The companion's Schedule (a day-by-day checklist for Persona 3 Reload) splits
each day into time slots: early morning, morning, lunch, afternoon, daytime,
after school, evening, and the Dark Hour. The code needs two separate facts
about a slot: the words to show for it, and its position in the day for
sorting.

## What was built first

Both facts went into one table of pairs (source: PR #51):

```js
slots = {
  EM: ["Early morning", 0],
  M: ["Morning", 1],
  L: ["Lunch", 2],
  // ...
};
```

and were read by index: `slots[x][0]` for the words, `slots[x][1]` for the
position. One table per slot felt compact: everything about a slot in one
place.

## What it cost the reader

Read the call site on its own: `this.slots[slot][1]`. Nothing there says
what the `1` is. The reader has to scroll to the table, see that each value
is a pair, and remember that the second element is the position and the
first the label. Every use site carries that memory cost, and a slip between
`[0]` and `[1]` is a quiet bug: a string sorts, a number prints.

The one-line version of this lesson ("two lookups are two named constants")
didn't make sense to the owner on its own, so here it is from the reader's
side: the name at the call site should say what comes back.

## The better answer

His sketch, two constants, each answering one question:

```js
const POSITION = { EM: 0, M: 1, L: 2 /* ... */ };
const LABEL = { EM: "Early Morning", M: "Morning" /* ... */ };
```

Now the call sites read `POSITION[slot]` and `LABEL[slot]`. A reader knows
what they get without looking anything up. Not built yet at the time of
writing; it lands with the Schedule rework.

## When it applies and when not

When a table's values are tuples read by index, and the call sites use one
element at a time, split it. When the values are a real record used
together (a slot's label and colour always drawn as one chip, say), an
object with named fields, `{ label, position }`, may read better than two
tables. The test is the call site: does the name there say what it holds?
