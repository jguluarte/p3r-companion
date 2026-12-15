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

| Path       | What it is                                               |
| ---------- | -------------------------------------------------------- |
| `src/`     | The page template, the fusion script and the schedule    |
| `data/`    | Compendium, chart, skills, special recipes and DLC data  |
| `vendor/`  | aqiu384's megaten-fusion-tool P3R data files (read only) |
| `tools/`   | Builds the compendium blob from `data/` and `vendor/`    |
| `build.py` | Puts it all together into `dist/index.html`              |
| `tests/`   | Checks that drive the built page in jsdom and WebKit     |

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
for the build, Node for the checks, Playwright's WebKit for the start-up
test).

```bash
make build            # writes dist/index.html
make test             # builds, then runs the checks and the year replay
make integration-test # builds, then runs every tests/*.test.js on the page in WebKit
```

The checks started life as probes written during review rounds. Most of them
print what they found rather than asserting it, so `make test` fails on a
crash, a timeout or a page error, and on any problem the year replay turns up.
It's worth reading the output when you change something.

`make integration-test` runs on demand, on a Mac, before a merge and before a
publish. jsdom runs a page differently from a browser, so a page can pass the
checks and still stop at "Loading…" on the iPad.

To publish, put `dist/index.html` up as a new version of the artifact.

## The Playthrough

The Playthrough is your persistent copy of the compendium for one
playthrough. It holds your registration and what you carry (level, summon
cost and skills per Persona), the Elizabeth requests you've done, the DLC you
own, your settings (show locked, ignore game state) and the Fuse tab's last
inputs. The page hides Personas you can't get yet, judged from your checkoffs
and level, and the calculator and builder plan from your registration, with
summon costs.

## Saving

Progress saves to the browser at once and to the signed-in Claude account
about a second later (`claude.use("db")`, docs `data/users/<id>/p3r100` and
`data/users/<id>/p3rpt`). Each save carries a stamp. On open, the page takes
the account copy if another device saved since; while open, it checks again
on focus and every minute, and shows a "refresh" bar instead of overwriting
a newer copy. There is no live sync. `tests/saving.test.js` checks this in
WebKit, with a stand-in for the account shared by several browsers.
`tests/probes/save.js` checks one case more, a device carrying over a save
from before the stamps; run it alone with
`node tests/probes/save.js dist/index.html`.

## Open issues

- `t.js`, `t3.js` and `t6.js` time out under `make test` since the saving
  change. The page's one-minute check keeps jsdom's event loop alive, so
  those probes need to close their window or exit when done.
- The year replay is slow (over 10 minutes) and wasn't run on the saving
  change.
- In the Fuse tab, the autocomplete list can stay open, and a stale "No
  Persona named" line can stay after a Plan tap.
