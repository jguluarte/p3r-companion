# Keep the game's data apart from the code

## The situation

The first version of the companion, built by another agent system, carried
game facts inside the page's script. `src/page.html` hard-coded `ARC_ORDER`
(the order of the Arcana, a Persona's suit), `ARCDATA` (every Arcana's
Personas with their levels, 173 entries) and `SPECIAL` (20 special fusion
recipes). The same facts were also in the compendium the build produces from
sourced data, so there were two copies. The Social Link facts (a Social Link
is a bond tied to one Arcana): who each is with, which Persona and item rank
10 gives, the names the Schedule's lines use, also lived in page tables
(`ARCDATA`, `WHO`, `LINKED`).

## What it cost

Facts in code can't be checked against their sources, can't be reused by a
build step or a test without loading the page, and mix "what the game is"
with "how the page works". When two copies exist, a fix to one leaves the
other stale. A review of that first version found the copies agreed at the
time, which was luck rather than design.

## The better answer

The facts move into files under `data/`, one record per thing, each with its
sources. The Social Link facts went first (source: PR #32), into
`data/social_links.json`, one record per link keyed by Arcana:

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

From the first commit of the next game's tool: game facts live in data files
with their sources; code holds behaviour. The lesson is the owner's own,
from his review of the repo notes. It also makes the next tool easier to
start, since the code can be reused and the data replaced. For deciding
whether a particular answer is a fact or a rule, see
`put-the-answer-in-the-data.md`.
