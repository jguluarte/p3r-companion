# Find the real problem first

Before writing code that works something out, stop and ask three things.
What do I have? What do I need? And does the answer belong in the code, or
in the data? The shortest route from the input in front of you to the output
you need is often code that recovers something the data left out. The better
answer is usually to put it in.

The owner on what this lesson is: "how to recognize a problem and arrive at
the appropriate solution....not just taking the shortest route to get there."
And: "This learning really isn't about "dates", but rather solving problems
with the appropriate solution instead of coding around them."

## What it looks like done well

In dos2-skills (`~/code/dos2-skills`), the owner's earlier game tool, every
fact the page filters or sorts by is a field in the data
(`src/data/skills.yaml`):

<!-- prettier-ignore -->
```yaml
- name: Bleed Fire
  primary_tree: Pyrokinetic
  secondary_tree: Polymorph
  investment: 1
  url: https://divinityoriginalsin2.wiki.fextralife.com/Bleed+Fire
  ap_cost: 1
  sp_cost: 0
  range: 13m
  cooldown: 3
  effect: >
    Enemies will bleed fire when hit. Also creates a small fire area
    beneath each target and ignites surfaces in the area.
```

The `effect` is text for people to read, and nothing reads facts out of it.
What the code does work out is a real rule over facts it has: a skill "has a
cost" when either cost is above zero, computed once as it loads.

## The missing year

This Persona 3 Reload companion's Schedule is a day-by-day checklist of the
game's school year, read from a text file:

```
4/18|E|Story event → Fool 1
```

The year runs from April to March, across two calendar years, so to list it
in order the code has to know that January comes after December. The data
gave only month and day, so a rule worked the year out:

```js
year(month) {
  return month >= 4 ? 2009 : 2010;
}
```

The owner thought this was reasonable given what the coder had: "It didn't
occur to you to expand the data to allow it to be matter of fact instead of
writing a function to determine what it should be."

Ask the three questions. I have month and day. I need dates that sort. The
year is a fact a person can write down, so it belongs in the data:
`2009/4/18`. With it there, dates sort as dates, and the rule, its test and
the game fact hidden inside it all disappear. The page needn't show the year.

## Ranks read out of sentences

The same file's items are sentences for people. Other features needed facts
from them: the Social tab needs the rank an item sets (a Social Link is a
bond tied to one Arcana, ranked 1 to 10), stat tags need which social stat an
activity raises, and locks need to know which item unlocks a Persona. The
first version read every one of those facts out of the wording, with about
45 regular expressions:

```js
this.#rankUp = new RegExp(`→ (${arcanas}) (\\d+)`);
// ...
[/^Wild Duck Burger/, "Courage"],
[/^Karaoke/, "Courage"],
```

So the wording became a format nobody could see. Reword an item and its fact
silently vanished. And a miss looked normal: of the year's items, 236 set a
rank, floor, level or request and 509 set nothing, so "no match" was the
common case. About 20 items had no stat tag until PR #45 moved those stats
into a sourced data file, [`data/social_stats.json`][1], one entry per activity:

```json
"Digital Cram School": {
  "stat": "Academics",
  "sources": ["https://ecruteakforest.com/p3rsoft"]
}
```

The rank an item sets is the same kind of fact, and the answer is the same: a
field of its own in the data, beside the text people read, so the text can be
reworded freely.

The owner had said this in another repo, about a value packed into an id for
the receiver to split back out: "Don't split on `_` to derive value like
this... can't we pass in values?"

## Noticing the drift

A function whose only reason to exist is a gap in its input. A regular
expression over text written for people, to get a fact a feature depends on.
A game fact sitting inside a rule (`month >= 4` is the school year's start).
"No match" being an ordinary outcome. Each time, go back to the three
questions before writing the code.

## Where it stops

Some answers are rules, not facts. The fusion chart is data, but choosing a
result from it by level is a rule the game defines, and code is its home. The
question is whether the code computes something real, or recovers something
the data dropped. Matching text is also fine where it only changes how
something looks and a miss shows plainly on screen.

[1]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/social_stats.json
