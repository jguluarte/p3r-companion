# P3 Reload companion

A single page companion for a Persona 3 Reload playthrough, built to sit next
to the game on an iPad (or a phone, in a pinch). It's a 100% schedule whose
activities you complete as you go, plus a Persona compendium that tracks the
ones you have registered.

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

A card for each Social Bond, with its Arcana and its rank. A bond appears once
one of its rank ups is completed in the Schedule, or when Settings shows every
bond.

### Personas

The list of Personas, each with its level, its Arcana, its affinity to each
element and a card that shows whether it's registered. Pressing an empty card,
here or on its Persona's page, asks whether to register that Persona. A
Persona's name opens its page: its stats, the moves it learns, how to fuse it,
and what it fuses into. On a registered Persona's page, a gear changes its level
and its stats, or un-registers it.

### Skills

The list of skills, each with its type, its cost and what it does. It sorts by
name, type or cost, and filters by name and type. A skill's name opens its
page: the Personas that learn it, and the level each one learns it at. The ones
you can't get yet stay hidden until you ask for them.

### Your level

Your level is in the header, on any page. It starts at 1. The chevrons beside it
lower and raise it, or you can type another over it.

The Persona list and a skill's learners leave out the Personas above it. DLC
Personas aren't held to it, and showing all Personas lists them whatever your
level.

A Persona's page shows the fusions you can reach. "Fuse me" lists the ones whose
ingredients are each within your level or registered, even when the Persona
itself is above your level. A special fusion always shows its whole recipe,
whatever your level and whether or not you can get each ingredient yet. "As a
component" lists what the Persona fuses into up to your level, with each partner
within your level or registered. It lists nothing for a Persona above your level
that you haven't registered. Either one says "Keep leveling!" when it has no
fusion to list. Whichever of the two is open stays open until you press the
other, on the next Persona too. Showing all Personas lists fusions whatever your
level. Your level changes nothing about what fuses into what.

### Settings

Settings open from the header, on any page.

The Social, Personas and Skills pages hide spoilers until you turn them on: the
Personas you can't get yet and the skills you haven't unlocked, the Social Bonds
you haven't formed, and what a bond gives you at rank 10. The Personas and the
skills share a switch, the other two have their own, and one more shows them
all. On the Schedule, an activity of a bond you haven't formed has a social tag
in place of its Arcana's, unless it raises the bond's rank.

A switch for each DLC says which ones you own. The Persona list holds a DLC's
Personas once you own it, or when their own spoiler switch is on. The Personas
of a DLC you own count as registered in the compendium.

Another switch keeps completed activities showing in the Schedule.

## Where the data comes from

The game's data is YAML in `src/data`: the schedule, the Personas, their
skills, the Arcana, the fusion chart and the DLC. No number or link in it
is invented, and each Persona lists the pages its values came from. Where
sources disagree, the data takes GameFAQs' value. A file with an entry that
doesn't fit its shape stops the page from loading.

The schedule draws on PowerPyx's 100% walkthrough and GameFAQs' walkthrough,
and only covers sequencing (no boss strategies).

The Persona values and each skill's type and cost draw on aqiu384's
[megaten-fusion-tool](https://github.com/aqiu384/megaten-fusion-tool) and
GameFAQs' guide.

## How it is tested

Most of the page is covered by unit tests that run without a browser. They sit
in `test/` folders beside what they test, and the data has its own: a name one
file uses has to be in the file that defines it. Storybook shows each
component in each of its states, at iPhone, iPad and computer sizes.

## License

The page and its code are under the
[PolyForm Noncommercial License 1.0.0](LICENSE): you may use and change them
for any noncommercial purpose.

Required Notice: Copyright 2026 jguluarte

## Not affiliated

This is a fan project, not affiliated with or endorsed by Atlus or Sega. The
game's name, and the names and text from it, belong to their owners.
