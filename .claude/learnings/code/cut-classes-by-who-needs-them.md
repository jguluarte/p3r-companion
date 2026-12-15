# Cut classes by who needs the thing

## The situation

The companion is a page for Persona 3 Reload whose main tab, the Schedule,
is a day-by-day checklist of the game's school year. It is the first of
several tools for different games, so agents building it were told to keep
"Persona 3 Reload's data apart from what the next game reuses".

The schedule is read from `src/schedule.txt`, rows like
`4/18|E|Story event → Fool 1` (date, time slot, items). To list the year in
order, the code needs two game facts: the order of a day's time slots (early
morning, morning, lunch, ... evening, the Dark Hour), and which calendar year
each month falls in, since the school year runs April to March.

## What was built first

Following the brief's line about game data, those facts went into a class of
their own (source: PR #51):

```js
export class Calendar {
  slots = {
    EM: ["Early morning", 0],
    M: ["Morning", 1],
    // ... through DH: ["Dark Hour", 7]
  };
  year(month) {
    return month >= 4 ? 2009 : 2010;
  }
  dateKey(month, day) {
    return this.year(month) * 10000 + month * 100 + day;
  }
  slotOrder(slot) {
    return this.slots[slot][1];
  }
}
```

The schedule reader was handed a `Calendar` and asked it for sort keys. It
seemed reasonable: the game-specific facts were in one place, apart from the
reusable schedule code.

## What was wrong with it

The ordering rules ended up in an object that neither owner of the ordering
held. Ordering the year is the timeline's job; ordering slots within a day is
the schedule entry's job. With `Calendar` in between, a reader looking for
"how is the Schedule ordered?" finds the sort in one class and the rules it
depends on in another, and has to hold both.

"Is this reusable?" was the wrong first question. It sorts code by where it
might go someday, not by what it does now.

## The better answer

Ask "who needs this?" and "what is the app built around?" first. His shape,
agreed and not built yet at the time of writing: `Timeline` loads every
schedule entry and keeps them in date order; each `Schedule` entry orders
itself within its day using two module constants (see
`one-constant-per-meaning.md`); the year moves into the data file, so no rule
guesses it (see `../data/put-the-answer-in-the-data.md`); and `Calendar` goes
away.

Game data still stays apart from reusable code, but at the level of files of
data, not by carving a class out of the code that uses it.

## Recognising it again

A class that exists to hold another class's rules, and whose only callers are
that one class, is a sign. So is a class justified by "the next game would
replace this" rather than by what it does in this one.

## When it doesn't apply

When several parts of the app really share a set of rules (for example a
calendar the Schedule, a planner and a reminders view all ask), a class of its
own may be right, because then it has more than one owner to serve.
