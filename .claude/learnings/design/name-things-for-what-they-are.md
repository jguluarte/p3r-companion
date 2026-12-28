# Name things for what they are

A name comes from the domain, the player's world, and says what the thing is
where it is used. Sloppy names come from whatever word was nearest while
coding: the file format, a casual verb, a category. They make every reader
translate, and they hide where logic belongs.

The owner asked for "better recognition when you're slapping sloppy names on
things. Such as: ticked, row, line".

## What it looks like: dos2-skills

In dos2-skills (`~/code/dos2-skills`), his earlier game tool, a filterable
list of Divinity: Original Sin 2 skills, the names are the game's and the
page's: `Skill`, `Filter`, `PrimaryFilter`, `SkillCard`, `TreeFilterPanel`.
A question reads as one at the call site, in the domain's words:

<!-- prettier-ignore -->
```js
execute = (skills) => skills.filter( (s) => s.has(this.filter.primary) );
```

`s.has(this.filter.primary)`: the skill has the primary tree. No reader asks
"has what?".

## What happened here

### Named for the file, not the app

This Persona 3 Reload companion's main tab is the Schedule, a day-by-day
checklist of the game's school year, read from a text file with rows like
`4/18|E|Story event → Fool 1`. When the reading code moved into its own
module, it got four classes:

```js
// one row of schedule.txt: month, day, slot, items
class Row {}
// one checkable item: id, text, day, slot, kind
class Line {}
// reads the file, builds every Row and Line
export class Schedule {}
// the slot names and the school year's dates
export class Calendar {}
```

A row is a row of the file; a line is a line of text. Nobody playing thinks
in rows and lines. The thing the owner checks off is an entry on his
schedule, and the ordered whole is a timeline of the year. His words:
"`Line` should really probably be named `Schedule` because the app's
schedule is oriented around these objects. It then allows this particular
class to contain maybe more of the logic surrounding what we can get from a
given date, or specific entry to take care of."

The agreed shape, not built at the time of writing: `Timeline` loads every
`Schedule` entry and keeps them in date order, and each `Schedule` entry
orders itself within its day. Once the checkable thing was called a `Line`,
it hadn't occurred to anyone that it should know its own order.

### A name that repeats its category

The class answering questions about the player's progress was called
`GameState`. The owner: "The word "state" here means something like `The
values of all parameters at a specific point in time or computation`.
Which....kinda makes the name redundant." Every object holds values at a
point in time. A name says which values, and for what.

The same fault came back as `compendium.registered`, the Personas the player
has registered (PR #229). The owner: "the persona in the compendium _are the
registered persona_ -- so "registered" is kinda redundant". It became
`compendium.personas`. Where the container already says it, the name doesn't
repeat it.

### The page's word, everywhere

The page says "checked off" for an item the player has done, never "ticked".
A name in code that says `ticked` makes every reader map one word onto the
other. Use the word the page shows, in the code and the tests too.

Short names are the same fault at the smallest size: fields called `n`, `a`,
`l` and `k` for a Persona's name, Arcana, level and kind. That is in
`give-code-room-to-read.md`.

### Yoda names

A run of test helpers got names such as `entryOf`, `dayWith` and
`onTheirDays` (PR #367). Each is half a phrase: it only makes sense once the
reader has the argument and turns the words around. The owner: "The recent
naming style you use is almost like yoda. If you write a variable as `...Of`
-- that is your sign you need to do better with naming".

A function says what it does, in the order people say it. In place of
`onTheirDays` he offered `renderActivity`, and in place of a check called
`isBeside`, `isAdjacentTo` (PR #357).

Agents that reviewed these names as he would had passed them, because they
asked whether a name could be worked out. The test is whether it reads
naturally on its own, before any explanation.

### Plain, when it means default

The same stories called an activity with nothing extra on it "plain", in
`isPlain` and `plainKeys` (PR #369). They became `isDefault` and `keys`. The
owner: "don't use the word `plain` for things when `default` is more
accurate?" The story showing that activity was already named Default.

## Noticing the drift

Before naming, ask what the app is built around, in the player's words:
entries, links, quests, recipes. If a class name could be swapped for a file
format word (row, line, record) without losing meaning, it's named for the
file. If a name invites "...what?", or is a category word (state, data,
info, manager), it doesn't yet say what the thing is.

A name ending in `Of` is a sign to start again. So is any name that needs a
comment, or its argument, before it means something.

## Where it stops

Code whose job really is the file, such as a parser or a build step reading
and writing formats, is right to use the file's words. The lesson is about
the names the rest of the app talks to.
