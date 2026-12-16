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

| Path              | What it is                                                          |
| ----------------- | ------------------------------------------------------------------- |
| `src/`            | The new Svelte page, its script in `src/js/`                        |
| `src/data/`       | The new page's game data, in YAML                                   |
| `.config/`        | The new page's Vite and vitest configs                              |
| `legacy/src/`     | The page template, its style sheet and the schedule                 |
| `legacy/src/js/`  | The page's script, with unit tests in `legacy/src/js/test/`         |
| `legacy/data/`    | Compendium, chart, skills, recipes, DLC and Social Links            |
| `legacy/vendor/`  | aqiu384's megaten-fusion-tool P3R data files (read only)            |
| `legacy/tools/`   | Builds the compendium blob from `legacy/data/` and `legacy/vendor/` |
| `legacy/build.py` | Puts it all together into `legacy/dist/index.html`                  |
| `legacy/tests/`   | Checks that drive the built page in WebKit                          |

`legacy/src/schedule.txt` is one line per time slot (`date|slot|item;item;...`).
The schedule follows PowerPyx's 100% walkthrough, and only covers sequencing
(no boss strategies).

## Where the data comes from

Every fusion rule and every source it came from is in
[legacy/data/rules.md](legacy/data/rules.md), with anything the sources disagree
on marked as unconfirmed. [legacy/data/SCHEMA.md](legacy/data/SCHEMA.md) covers
the compendium files. The page itself has a Sources section, too.

## Building and testing

Tooling comes from [devbox](https://www.jetify.com/devbox) and direnv (Node and
Vite for the new page, Python and esbuild for the old one, Playwright's WebKit
for the old page's start-up test).

```bash
make build                    # writes dist/index.html, which opens from disk
make start                    # serves the new page on port 8000 as you edit
make unit                     # runs the new page's tests in vitest
make legacy-build             # writes legacy/dist/index.html
make legacy-unit              # runs legacy/src/js/test in vitest: no browser
make legacy-integration-test  # builds, then drives the page in WebKit
```

`make legacy-integration-test` runs on demand, on a Mac, before a merge and
before a publish.

To publish, put `legacy/dist/index.html` up as a new version of the artifact.

## The Playthrough

The Playthrough is your persistent copy of the compendium for one
playthrough. It holds your registration and what you carry (level, summon
cost and skills per Persona), the Elizabeth requests you've done, the DLC you
own, your settings (show locked, ignore game state) and the Fuse tab's last
inputs. The page hides Personas you can't get yet, judged from your checkoffs,
and the calculator and builder plan from your registration, with summon
costs.

## Saving

Progress saves to the browser at once and to the signed-in Claude account about
a second later (`claude.use("db")`, docs `data/users/<id>/p3r100` and
`data/users/<id>/p3rpt`). Each save carries a stamp. On open, the page takes the
account copy if another device saved since; while open, it checks again on focus
and every minute, and shows a "refresh" bar instead of overwriting a newer copy.
There is no live sync. `legacy/tests/saving.test.js` checks this in WebKit, with
a stand-in for the account shared by several browsers.

## Open issues

- In the Fuse tab, the autocomplete list can stay open, and a stale "No
  Persona named" line can stay after a Plan tap.
