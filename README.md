# P3 Reload companion

A single page companion for a Persona 3 Reload playthrough, built to sit next
to the game on an iPad (or a phone, in a pinch). It's a 100% schedule you check
off as you go, plus a Persona compendium that tracks the ones you have
registered.

The wikis aren't quite good enough to play from, so this puts each day's
activities in one place and remembers what's done.

The page is one self contained `index.html`, published as a Claude artifact.
Your progress is saved on the page, so the same link picks up where you left
off.

## What the page does

### Schedule

The game's year, day by day. Each day lists its activities under the time of
day they happen in, and each activity has a checkbox. An activity shows what it
raises, where it happens, and the answers or steps it needs.

### Social

A card for each Social Bond you have formed, with its Arcana and its rank. A
bond appears once one of its rank ups is checked off in the Schedule.

### Personas

The list of Personas, each with its Arcana, its level, its affinity to each
element and a checkbox that registers it. A Persona's name opens its page: its
stats, the moves it learns, and the pairs that fuse into it.

### Settings

A switch for each DLC pack. The Persona list holds a pack's Personas once you
own it.

## Running it

devbox provides the tools, and `devbox shell` loads them. From there, `make`
runs everything:

| Command          | What it does                                   |
| ---------------- | ---------------------------------------------- |
| `make start`     | Serves the page on port 8000                   |
| `make build`     | Writes the page to `dist/index.html`           |
| `make unit`      | Runs the unit tests                            |
| `make storybook` | Serves the stories on port 6006                |
| `make lint`      | Checks the YAML, the formatting and the styles |

## Where the data comes from

The game's data is YAML in `src/data`: the schedule, the Personas, their
skills, the Arcana, the fusion chart and the DLC packs. No number or link in it
is invented, and each Persona lists the pages its values came from. A file
with an entry that doesn't fit its shape stops the page from loading.

The schedule follows PowerPyx's 100% walkthrough, and only covers sequencing
(no boss strategies).

## How it is tested

Most of the page is covered by unit tests that run without a browser. They sit
in `test/` folders beside what they test, and the data has its own: a name one
file uses has to be in the file that defines it. Storybook shows each
component in each of its states, at iPhone, iPad and computer sizes.
