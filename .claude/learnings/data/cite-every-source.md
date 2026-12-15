# Cite a source for every piece of game data

## The situation

Game facts come from wikis and guides, and for Persona 3 Reload they
disagree: on fusion rules, on which stat an activity raises, on which number
a request has in the game's list. The owner builds these tools for games where the wikis
aren't quite good enough, so a tool that quietly picks one source repeats
their problem.

## What is done here

The rule from the start was never to invent a number or a URL. Every record
in `data/` carries the pages it came from. From `data/social_stats.json`:

```json
"Digital Cram School": {
  "stat": "Academics",
  "sources": ["https://ecruteakforest.com/p3rsoft"]
}
```

Fusion rules are listed with their sources in `data/rules.md`; where sources
disagree the rule is marked UNCONFIRMED and the page's Guide says so. When
the Schedule's lines were given the social stat they raise (source: PR #45),
one item's stat was left blank because its sources differ, rather than
picking one. The page has a Sources link in its header.

## Where it isn't done yet

Two early requests (tasks the game's Velvet Room attendant sets) have numbers
that differ between sources, and at the time of writing the page doesn't say
so. Saying where sources disagree is the part most easily missed.

## Why it matters

A fact with a source can be rechecked when someone doubts it, and a
disagreement shown to the player lets him decide, instead of the tool being
confidently wrong.

## When it applies

Always, for game data. Code behaviour and the tool's own choices (layout,
colours) need no source.
