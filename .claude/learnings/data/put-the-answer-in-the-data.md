# Put the answer where it belongs: in the data or in the code

## The situation

The companion's Schedule is a day-by-day checklist of Persona 3 Reload's
school year, read from `src/schedule.txt`:

```
4/18|E|Story event → Fool 1
```

The game's year runs from April to March, so it spans two calendar years.
To list the checklist in order, the code has to know that January comes after
December. The data gave only month and day.

## What was built first

A rule worked the year out from the month (source: PR #51):

```js
year(month) {
  return month >= 4 ? 2009 : 2010;
}
```

The owner thinks this was reasonable given what the coder had: the file said
`4/18`, so the code made `4/18` sortable. In his words, "It didn't occur to
you to expand the data to allow it to be matter of fact instead of writing a
function to determine what it should be."

## What was wrong with it

The rule exists only because the data left the year out. It is one more
piece of logic to read, test and trust, and it encodes a game fact (the
school year starts in April) in a place nobody would look for one. Write the
year into the data, `2009/4/18`, and the rule disappears: dates sort as
dates. The year needn't be shown on the page.

## The real lesson

He was clear this isn't about dates: "This learning really isn't about
"dates", but rather solving problems with the appropriate solution instead of
coding around them." When a piece of code is working something out, stop and
notice what you have, what you need to do, and whether the answer belongs in
the code or in the data. If the answer is a fact, a fact that a person could
simply write down, it usually belongs in the data, and the code reads it.

The same pattern shows up elsewhere in this repo. Social Link ranks are read
out of sentences by a regex (`→ (Fool|Magician|...) (\d+)` against
`Story event → Fool 1`); the rank is a fact the data could carry as a field.
Which social stat (Academics, Charm, Courage) an activity raises was first a
table of regexes over item text in `src/js/line_kinds.js`:

```js
[/^Wild Duck Burger/, "Courage"],
[/^Karaoke/, "Courage"],
```

Some of those facts have since moved into a sourced data file,
`data/social_stats.json`, with an entry per item and the pages it came from.
The year in the dates is agreed and not built yet at the time of writing.

## When it doesn't apply

Some answers are rules, not facts: the fusion chart is data, but choosing a
result by level from it is code. When the answer follows from other data by
a rule the game itself defines, code is the right home. The question is
whether you are computing something real or recovering something the data
dropped.
