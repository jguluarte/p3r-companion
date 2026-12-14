# P3 Reload companion

A single page companion for a Persona 3 Reload playthrough, built to sit next
to the game on an iPad (or a phone, in a pinch). It's a 100% schedule you check
off as you go, plus a Persona compendium, a fusion calculator and a builder
that plans from what you actually have registered. It knows roughly where you
are in the game, so it hides Personas you can't get yet (you can still show
them if you're curious, or ignore game state entirely to plan ahead).

The page is one self contained `index.html`, published as a Claude artifact.
Your progress is saved on the page, so the same link picks up where you left
off.

## What's in here

| Path            | What it is                                                |
| --------------- | --------------------------------------------------------- |
| `src/`          | The page template, the fusion script and the schedule     |
| `data/`         | Compendium, chart, skills, special recipes and DLC data   |
| `vendor/`       | aqiu384's megaten-fusion-tool P3R data files (read only)  |
| `tools/`        | Builds the compendium blob from `data/` and `vendor/`     |
| `build.py`      | Puts it all together into `dist/index.html`               |
| `tests/`        | Checks that drive the built page in jsdom                 |

`src/schedule.txt` is one line per time slot (`date|slot|item;item;...`).
The schedule follows PowerPyx's 100% walkthrough, and only covers sequencing
(no boss strategies).

## Where the data comes from

Every fusion rule and every source it came from is in
[data/rules.md](data/rules.md), with anything the sources disagree on marked
as unconfirmed. [data/SCHEMA.md](data/SCHEMA.md) covers the compendium files.
The page itself has a Sources section, too.

## Building and testing

Tooling comes from [devbox](https://www.jetify.com/devbox) and direnv (Python
for the build, Node for the checks).

```bash
make build    # writes dist/index.html
make test     # builds, then runs the checks and the year replay
```

The checks started life as probes written during review rounds. Most of them
print what they found rather than asserting it, so `make test` fails on a
crash, a timeout or a page error, and on any problem the year replay turns up.
It's worth reading the output when you change something.

To publish, put `dist/index.html` up as a new version of the artifact.
