# State facts as data fields, not inside sentences

## The situation

The companion's Schedule (a day-by-day checklist for Persona 3 Reload) is a
list of human-readable items:

```
4/18|E|Story event → Fool 1
```

Several features need facts buried in that text: the Social tab needs the
rank a line sets (a Social Link is a bond tied to one Arcana, with ranks 1 to
10), the stat tags need which social stat an activity raises, and locks need
to know which line unlocks a Persona.

## What was built

The first version, built by another agent system, pulled every fact out of
the sentences with patterns: about 45 regex or string tests on line wording
decided a line's kind, rank, stat, Persona steps and locks. Some are still in
`src/js/line_kinds.js`:

```js
this.#rankUp = new RegExp(`→ (${arcanas}) (\\d+)`);
// ...
[/^Wild Duck Burger/, "Courage"],
[/^Karaoke/, "Courage"],
```

It worked with no change to the data, which was written for people to read.

## What it cost

The wording became a format nobody could see. Reword a line and its fact
silently vanishes; none of the tests failed loudly. And a miss looked
normal: of the year's lines, 236 set a rank, floor, level or request and 509
set nothing, so "no match" was the common case. About 20 Dorm computer
lines had no stat tag until PR #45 put their stats in a sourced data file.

The owner had made the same point in another repo, about a value packed into
an id for the receiver to split back out: "Don't split on `_` to derive value
like this... can't we pass in values?"

These were findings from reading the code in an inventory of the first
version. No case is known where a parser finding nothing broke something he
saw, beyond the missing stat tags.

## The better answer

Give each fact a field of its own in the data, beside the text people read,
so the text can be reworded freely. Where a pattern must stay for now, a
pattern that finds nothing fails the build loudly, never yields an empty
answer. Ranks and locks are still read from wording at the time of writing;
see `put-the-answer-in-the-data.md` for the wider lesson.

## When it doesn't apply

Classifying text for display alone can match patterns cheaply when a miss
shows up plainly on screen. The lesson is for facts other features depend
on.
