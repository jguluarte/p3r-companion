# Keep the game's data apart from the code

## The situation

The first version of the companion was built by another agent system and
carried a lot of game facts inside the page: who each Social Link is with
(a Social Link is a bond tied to one Arcana, a Persona's suit), which Persona
and item its rank 10 gives, the names the Schedule's lines use for each
person. These sat in tables in `src/page.html`'s script (`ARCDATA`, `WHO`,
`LINKED`).

## What it cost

Facts in code can't be checked against their sources, can't be reused by a
build step or a test without loading the page, and mix "what the game is"
with "how the page works". A fix to a fact meant editing the script.

## The better answer

The facts moved into files under `data/`, one record per thing, each with
its sources (source: PR #32). `data/social_links.json`, one record per link
keyed by Arcana:

```json
"Chariot": {
  "person": "...",
  "schedule_name": "...",
  "rank_10_persona": "...",
  "rank_10_item": "...",
  "sources": ["https://..."]
}
```

(Values elided here.) `build.py` puts each file into the page as a JSON
script element, and the code reads it from there.

## When it applies

From the first commit of the next game's tool: game facts live in data
files with their sources; code holds behaviour. It also makes the next tool
easier to start, since the code can be reused and the data replaced. For
deciding whether a particular answer is a fact or a rule, see
`put-the-answer-in-the-data.md`.
