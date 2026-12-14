# Handoff: P3 Reload companion

Notes for the Claude Code agents taking this project over from the Claude
Duet channel that built it (Dec 13 to 14, 2026). Read this before changing
anything.

## What it is

One self contained page, published as a Claude artifact, that Justin keeps
open on an iPad (sometimes an iPhone) next to Persona 3 Reload on console.
In his words, he wants it to be his "player companion to parallel my
playthrough and make it possible for me to play in my min/max style".

It combines:

| Part         | What it does                                               |
| ------------ | ---------------------------------------------------------- |
| Schedule     | A 100% day by day schedule he checks off as he plays       |
| Arcana       | Social Links, with the Persona to carry for each           |
| Compendium   | Every Persona, with stats, skills, affinities, recipes and |
|              | what it can fuse into                                      |
| Persona page | One Persona: what it learns, what it can become (with the  |
|              | partner and fusion type), and his own copy of it           |
| Fuse         | A calculator (A + B) and a builder (target, wanted skills, |
|              | starting Persona) that plans from his own registration     |
| Guide        | Fusion rules, and where the sources disagree               |
| Sources      | Where every piece of data came from                        |

The parts link to each other: a schedule step that needs a Persona links to
its page, a Persona page links to the day it unlocks, and so on.

## Layout

| Path                        | What it is                                          |
| --------------------------- | --------------------------------------------------- |
| `src/page.html`             | The page template: markup, CSS, schedule code,      |
|                             | saving code                                         |
| `src/fusion.js`             | Compendium, Persona page, Fuse tab, Playthrough     |
| `src/schedule.txt`          | One line per time slot: `date\|slot\|item;item;...` |
| `data/comp/*.json`          | One file per Arcana: Personas, stats, skills        |
| `data/chart.json`           | Arcana fusion chart                                 |
| `data/special.json`         | Special fusion recipes                              |
| `data/skills.json`          | Skill list and effects                              |
| `data/dlc.json`             | DLC packs and their Personas                        |
| `data/rules.md`             | Every fusion rule with its sources; disagreements   |
|                             | are marked UNCONFIRMED                              |
| `data/SCHEMA.md`            | Format of the compendium files                      |
| `data/check/`               | Cross-check samples used during review              |
| `vendor/aqiu384/`           | aqiu384's megaten-fusion-tool P3R data, read only   |
| `tools/build_compendium.py` | Builds `dist/compendium.json` from `data/` and      |
|                             | `vendor/`                                           |
| `build.py`                  | Puts it all into `dist/index.html`                  |
| `tests/`                    | jsdom checks that drive the built page              |

## Where the data came from

- **Schedule:** PowerPyx's Persona 3 Reload 100% walkthrough, sequencing
  only. Justin likes that it has no boss strategies; keep it that way.
- **Fusion data and rules:** Game8, Game Rant, Samurai Gamers, PowerPyx,
  Prima Games, Siliconera, the Megami Tensei Wiki, a Steam guide, and
  aqiu384's megaten-fusion-tool data. The full list with URLs is at the top
  of `data/rules.md`.
- Where sources disagree, the page says so (Guide tab, "Where sources
  differ") rather than picking one silently. Never invent a number or a URL.

## Build, test, publish

Tooling comes from devbox and direnv (Python for the build, Node for the
checks). `devbox shell`, or let direnv load it.

```bash
make build                                   # writes dist/index.html
node tests/probes/save.js dist/index.html    # the saving check
make test                                    # all checks + year replay
```

- `make test` is slow: the year replay (`tests/replay/r3.js`) takes over 10
  minutes and was not run on the latest version.
- Most probes print what they found rather than asserting it; `tests/run.js`
  fails one on a crash, a timeout or a page error.
- Publish by putting `dist/index.html` up as a new version of the artifact
  `B9akACnz46WBuvT8Cg853i` (slug `522e21df-0cd2-496e-a0b5-ca597ba11155`)
  with Claude's artifact tools. Keep runtime contract 0.2.110 and the `db`
  and `user` capabilities, which the saving code uses. The artifact is
  private to Justin.
- Publishing to that link replaces what he plays with. Ask him first.

## Saving

Progress is saved twice: in the browser at once, and to his Claude account
about a second later, through `claude.use("db")` and `claude.use("user")`.

| Account doc              | Holds                                     |
| ------------------------ | ----------------------------------------- |
| `data/users/<id>/p3r100` | Schedule: `{done: "id,id,...", t, lvl?}`  |
| `data/users/<id>/p3rpt`  | Playthrough: `{json: "<Playthrough>", t}` |

| localStorage key | Holds                                                |
| ---------------- | ---------------------------------------------------- |
| `p3r-100-v1`     | Schedule checkoffs and stamp                         |
| `p3r-100-lvl`    | His level                                            |
| `p3r-100-hide`   | Folded sections                                      |
| `p3r-pt-v1`      | The Playthrough                                      |
| `p3r-seen`       | Stamps last read from or written to the account, and |
|                  | this device's last write                             |

Every save carries a stamp `t`. On open the page reads each doc. A stamp it
hasn't seen means another device saved, so it takes that copy, unless this
device has changes it never sent; then it shows a bar offering Refresh. While
the page is open it reads the stamps again on focus and once a minute, and
before every write. If another device saved, it shows the bar instead of
overwriting. Failed reads and writes retry every 15 seconds and when the
browser comes back online.

There is no live sync. The first build synced two devices live and merged
their changes; it was the source of most bugs across the review rounds.
Justin's call (Dec 14): "two device sync isn't....really needed". A page
refresh is fine. For this and any future game tool: load on open, save on
change, refresh when another device saved.

Older saves carry over: `p3r-100-base` and `p3r-pt-base` from the sync
version seed `p3r-seen` on first open, then are removed.

Each Claude account has its own progress. If he shares the page with his
husband, they don't see or overwrite each other's.

## The Playthrough

His framing: "think of it as a persistent copy of the compendium for a
playthrough". The Playthrough object (`PT` in `src/fusion.js`) owns:

- his registration and what he's carrying, with level, summon cost and
  skills per Persona;
- Elizabeth requests he's done (some unlock Personas);
- DLC packs he owns (a per-pack setting);
- settings: show locked Personas, ignore game state;
- the builder's and calculator's last inputs.

The schedule's checkoffs and his level live alongside it.

## Progress-aware gating

The page knows roughly where he is in the game, from his checkoffs and
level. By default it hides Personas he can't get yet: too high a level, an
item from a Tartarus floor he hasn't reached, a request not done, DLC he
doesn't own.

- "Show locked" shows them dimmed, still linked, with why they're locked.
- "Ignore game state" plans past his progress, for every Persona except DLC
  he doesn't own.
- The calculator and builder plan from his own registration, and list what
  each plan costs to summon (yen per Persona and a total) plus what's
  missing.

## Layout asks

- Must use the space well on an iPad Pro 11" in both orientations, and on
  iPhone. An early version broke on iPad landscape (narrow max width, a side
  column overflowing).
- Dark theme, Arcana-coloured accents, colours consistent across tabs (per
  Arcana, per activity).
- Settings live behind a button in the header, per tab, not as checkboxes
  across the top.
- Checking something off: the text shrinks for 2 seconds and then goes, so
  he can uncheck it in that time. No "Undo" popup. When items fold away, the
  item he's looking at must stay where it is on screen (no scroll jump).
- Fuse inputs autocomplete Persona names.
- Say "checked off", never the past tense of "tick", anywhere he'll see it.

## How he wants this work done

- Build what he describes, scoped to that. Ask him when a change needs a
  real design decision; decide internal details yourself.
- Reviews cover only the change being made, not a full QA pass of the tool.
  He was clear on this: a review of the saving change should look at the
  saving change.
- Reviews look for real problems (things that break, lose his data or give
  wrong results), not niche edge cases. Brief reviewers with the same scope.
- "3x3" means up to 3 review rounds with Opus, then up to 3 with Fable,
  fixing between rounds. The cap is a hard stop, even while he's asleep: if
  a tier still finds problems after 3 rounds, stop and wait for him. (The
  first build ran 16 Fable rounds overnight; he doesn't want that again.)
- Don't run the year replay or a full test pass for a small change unless he
  asks.
- Text in this repo is wrapped at 80 columns. Commits are authored as
  Claude's noreply address, never his email. One concern per commit.
- 24-hour time, plain prose, tables over bullet lists in docs for him.

## Open issues

- `t.js`, `t3.js` and `t6.js` time out under `make test` since the saving
  change. The page's one-minute account check keeps jsdom's event loop
  alive; those probes need to close their window or exit when done.
- Fuse tab: the autocomplete list can stay open after a pick, and an old
  "No Persona named" line can stay up after a Plan tap from a Persona page.
- Nobody has looked at this version rendered on a real iPad or iPhone. The
  checks run in jsdom only.

## Page comments with no reply yet

He left these on the live artifact; none has a reply. Read them with the
artifact comment tools before changing the parts they point at, and check
each against the current page: some may already be done.

- "This section takes too much usable space. It might be worthwhile to keep
  somewhere else, but not here"
- "I want to make sure I see the moves they'll learn, stat spread, etc. But,
  also, what is in my compendium save too."
- "these cards need to be more about the persona, and what category they're
  in..."
- "I think maybe the days where this needs to happen could use more color
  coding to call out when things need to happen?"
- "things like this likely need callouts in the grinding areas that I need to
  make sure I get certain persona with which levels. I should get this on
  4/21"
- "this is really the "current""
- "this sticky section takes up too much persistent space."
- "if these are persona I need, make sure the level is included if needed."
- "Make sure it says which stat"
- "each of these should be a sub-checkbox that collapses up into one like
  this"
- On wording: never the past tense of "tick"; say "checked off".
- "When I check boxes off ahead of time, it shouldn't collapse something as
  finished until the sections before it have finished. It should be a smaller
  text version crossed out in line until then. Once I'm on this day, and
  finish `after school`, _then_ it would collapse into the section header"
- "don't put this here, instead it should link to the jack frost details
  page."
- "if a step explicitly needs me to fuse, then it should probably be a card
  too, to call it out"
