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

A rebuild of the page is under way at the root. The old page is in `legacy/`
until the rebuild replaces it.

## Where the data comes from

Every fusion rule and every source it came from is in
[legacy/data/rules.md](legacy/data/rules.md), with anything the sources disagree
on marked as unconfirmed. [legacy/data/SCHEMA.md](legacy/data/SCHEMA.md) covers
the compendium files. The page itself has a Sources section, too.

The schedule follows PowerPyx's 100% walkthrough, and only covers sequencing
(no boss strategies).
