# Lessons for the next game

When something turns out to make this kind of tool much easier to build
again, add it here as one line. This is a short list of general lessons, not
a log of the work.

- Start with a repo up front.
- Keep the data separate from the implementation.
- Load on open, save on change, and refresh when another device saved; don't
  sync devices live.
- Cite a source for every piece of game data, and say where sources disagree
  instead of picking one silently.
- Hide what the player hasn't reached yet: no spoilers by default.
- Anything the player's progress or links point at gets a stable id, written
  in the data from a clear, deterministic formula, never from its position or
  wording. Here that's the schedule's checklist lines; another game's tool
  might track quests, items or map locations.
- State facts as data fields, not inside sentences a pattern has to match; a
  parser that finds nothing fails the build.
- A lock that can't find its condition stays locked and says so; it never
  fails open.
- Ship only data the build reads from the sourced files: one source of truth,
  with its version recorded.
- Keep the calculation rules (fusion, locks) runnable without the page, so
  they can be tested on their own.
- Version the saved state from the first save.
- Use one test runner from the start, with a full run reported as a single
  pass or fail line.
- Put screenshots on every UI PR from the first one.
- Start as ES modules with a bundler from the first commit; retrofitting
  modules into one big inline script is the expensive part.

## Shaping the domain

- Name a class for what the app is built around, in the player's words, not
  for the shape of the file it was read from: the thing checked off is a
  schedule entry and the ordered whole is a timeline; "row" and "line" only
  describe the text file.
- An object that lives only while a file is being read is a plain record
  inside its reader, not a class of its own.
- Cut classes by who needs the thing, not by game-specific versus reusable: a
  calendar class split out only to keep the game's facts apart leaves the
  ordering rules away from the classes that order things.
- Put whole dates in the data, year included, even when the year is never
  shown; a rule that works the year out from the month exists only because
  the data left it out.
- Two lookups are two named constants (a slot's label, a slot's position),
  not one table of pairs read by index.
- When a cheap mechanism stands in for the real structure, it is the wrong
  design even when the diff is small; check how the owner solved the same
  problem in a sibling repo before proposing one.
