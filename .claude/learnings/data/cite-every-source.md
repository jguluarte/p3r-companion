# Cite every source

Every piece of game data carries the sources it came from, and where sources
disagree, the tool says so instead of quietly picking one. Never invent a
number or a URL. A fact with a source can be rechecked when someone doubts
it; a disagreement shown to the player lets him decide, instead of the tool
being confidently wrong.

The owner builds these tools for games where the wikis aren't quite good
enough. A tool that silently picks one source repeats their problem.

## What is done here

Wikis and guides for Persona 3 Reload disagree: on fusion rules, on which stat
an activity raises, on which number a request has in the game's list. Every
record in this companion's [`data/`][1] carries the pages it came from. From
[`data/social_stats.json`][2]:

```json
"Digital Cram School": {
  "stat": "Academics",
  "sources": ["https://ecruteakforest.com/p3rsoft"]
}
```

Fusion rules are listed with their sources in [`data/rules.md`][3]; where
sources disagree, the rule is marked UNCONFIRMED and the page's Guide says so.
When the Schedule's items were given the social stat they raise (PR #45), one
item's stat was left blank because its sources differ, rather than picking one.
The page has a Sources link in its header.

## Where it isn't done yet

Two early requests (tasks the game's Velvet Room attendant sets) have numbers
that differ between sources, and at the time of writing the page doesn't say
so. Showing where sources disagree is the part most easily missed.

## Where it stops

Game data always needs it. The tool's own choices (layout, colours, its help
text) have no outside source and need none.

[1]: https://github.com/jguluarte/p3r-companion/tree/fa4f52e683a3383e2a477590cf24d4de266ceb96/data
[2]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/social_stats.json
[3]: https://github.com/jguluarte/p3r-companion/blob/fa4f52e683a3383e2a477590cf24d4de266ceb96/data/rules.md
