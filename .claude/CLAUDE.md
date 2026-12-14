# P3 Reload companion

## A template for future game tools

This is the first of the companion tools Justin builds for games he plays,
where the wikis aren't quite good enough. The next game's tool starts from
this one, as a template, skill or plugin, and the tools may later be published
on a site of his for others to use. Either way he wants to find them, use them
and look back on them over time.

Every agent working here keeps that in mind, and keeps what is specific to
Persona 3 Reload (its data, rules and schedule) apart from what the next game
can reuse.

## Lessons for the next game

When something turns out to make this kind of tool much easier to build
again, add it here as one line. This is a short list of general lessons, not
a log of the work.

- Start with a repo up front.
- Keep the data separate from the implementation.
- Load on open, save on change, and refresh when another device saved; don't
  sync devices live.
- Cite a source for every piece of game data, and say where sources disagree
  instead of picking one silently.
- Give each checklist item a stable id, not its position in a list.
