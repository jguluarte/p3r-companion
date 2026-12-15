# Cite a source for every piece of game data

## The situation

Game facts come from wikis and guides, and for Persona 3 Reload they
disagree: on fusion rules, on which stat an activity raises, on numbers. The
owner builds these tools for games where the wikis aren't quite good enough,
so a tool that quietly picks one source repeats their problem.

## What is done here

Every record in `data/` carries the pages it came from. From
`data/social_stats.json`:

```json
"Digital Cram School": {
  "stat": "Academics",
  "sources": ["https://ecruteakforest.com/p3rsoft"]
}
```

Fusion rules are listed with their sources in `data/rules.md`, and where
sources disagree the rule is marked UNCONFIRMED and the page's Guide says so
rather than picking one silently. Agents are told never to invent a number or
a URL. The page has a Sources link in its header.

## Why it matters

A fact with a source can be rechecked when someone doubts it, and a
disagreement shown to the player lets him decide, instead of the tool being
confidently wrong. A fact without a source is one nobody can verify later.

## When it applies

Always, for game data. Code behaviour and the tool's own choices (layout,
colours) need no source.
