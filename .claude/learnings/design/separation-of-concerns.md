# Separation of concerns

Each piece of a program handles one concern, and things that change for
different reasons live apart, so a change to one concern touches one place.
The idea is old and well described:
<https://en.wikipedia.org/wiki/Separation_of_concerns>. The owner linked it
three times on these lessons, and said of how the code here was cut: "you
don't know how to respect this rule. and it shows."

The hard part isn't knowing the rule. It is noticing that two things are
separate concerns when they look related.

## For a game companion tool

At the largest size, a companion tool has four concerns:

The data is the game's facts: its characters, its calendar, its recipes,
each with the sources they came from. It changes when the game's facts are
corrected. The model is the tool's domain objects and rules: a schedule
entry, a Social Link, what the player has checked off, how two things combine.
It changes when the tool's behaviour changes. The view is the components that
draw the model, and the styles are how they look.

dos2-skills (`~/code/dos2-skills`), the owner's earlier game tool, gives each
its own folder: `src/data/`, `src/js/`, `src/components/`, `src/css/`. The
layout and how a framework holds it are in
`../foundation/build-with-a-framework-from-the-start.md`.

The same rule holds inside the model, at smaller sizes: each class answers
one question, and each value means one thing.

## Two concerns in one class, because both were "date oriented"

This Persona 3 Reload companion's main tab is the Schedule, a day-by-day
checklist of the game's school year (April to March), read from a text file
with rows like `4/18|E|Story event → Fool 1`: the date, the time slot of the
day, the items. To list it in order, the code needed two things: the order
of the days across the year, and the order of the time slots within a day.

Both went into one class:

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

The owner: it "mixed two separate concepts together because they loosely
related due to being "date oriented"." Ordering the days of the year belongs
to the timeline that holds every entry. Ordering the slots of a day belongs
to the schedule entry itself. Neither needed a third class, and the year
didn't need a rule at all: it was missing from the data (that half is told
in `find-the-real-problem-first.md`).

The shape he agreed, not built at the time of writing: a `Timeline` loads
every schedule entry and keeps them in date order; each `Schedule` entry
orders itself within its day; the year is written in the data file; and
`Calendar` goes away.

`Calendar` was also there because the agents had been told to keep this
game's data apart from what the next game could reuse, and they carved a
class out of the code to do it. That separates by where code might go
someday, not by what it does now. Game data is kept apart at the level of
data files.

## Two meanings in one value

Inside `Calendar`, each slot's value was a pair: the words to show and the
position in the day. Call sites read it by index: `slots[x][0]` for the
words, `slots[x][1]` for the position. Nothing at `this.slots[slot][1]` says
what the `1` is; the reader scrolls to the table to find out, and a slip
between `[0]` and `[1]` is a quiet bug.

His sketch gives each meaning its own constant:

```js
const POSITION = { EM: 0, M: 1, L: 2 /* ... */ };
const LABEL = { EM: "Early Morning", M: "Morning" /* ... */ };
```

Now the call site says what it gets: `POSITION[slot]`, `LABEL[slot]`.

## Game facts inside page code

The first version kept game facts in the page's script. [`src/page.html`][1]
hard-coded the order of the Arcana (a Persona's suit), every Arcana's
Personas with their levels (173 entries), 20 special fusion recipes, and the
Social Link facts: who each link is with, and what rank 10 gives. The same
facts were also in a compendium the build made from sourced data, so there
were two copies, and a fix to one left the other stale. They agreed at the
time, by luck rather than design.

Facts in code can't be checked against their sources, and can't be read by a
build step or a test without loading the page. They moved into data files,
one record per thing with its sources. The Social Link facts went first
(PR #32), into [`data/social_links.json`][2]:

```json
"Chariot": {
  "person": "...",
  "schedule_name": "...",
  "rank_10_persona": "...",
  "rank_10_item": "...",
  "sources": ["https://..."]
}
```

(Values elided.) The build puts each data file into the page, and the code
reads it from there. Starting the next game's tool, the data is what gets
replaced, and the code can be carried over.

## The object that ties things together owns no implementation

`Game` answers what the page asks about the player's game, from the parts of
the save it is handed. In PR #229 an activity listing Personas counts as
completed once every one is registered. "Has every one of these Personas"
went onto `Compendium`, which holds them, and `Game.isCompleted(activity)`
only wraps the parts' answers together. The owner: "It is the sort of place
where we wrap things together. This object is looking better though. I think
it not owning all of the implementation bits as much helps to make it easier
to understand. Learn from this."

A sign of drift: a method on the tying object that loops over another part's
data, instead of asking that part.

## Noticing the drift

Describe the piece in one sentence. If the sentence needs "and" between two
unrelated jobs, it holds two concerns. Other signs: a class whose methods
serve callers that have nothing to do with each other; a table whose call
sites each use one half of its values; a fact about the game typed into a
code file; and above all, things grouped because they share a word (date,
player, item) rather than a reason to change.

## Where it stops

When several parts of the app really do ask the same set of questions (a
calendar a schedule, a planner and a reminder view all use), one class
serving them all is right: it has one concern and several callers. And a
split costs a name and a place to look, so tiny things don't always earn one
(see `design-intentional-components.md`).

[1]: https://github.com/jguluarte/p3r-companion/blob/cbcfd49847626c2ae24a4118dc011844342f3100/src/page.html
[2]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/social_links.json
