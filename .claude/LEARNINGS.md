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
