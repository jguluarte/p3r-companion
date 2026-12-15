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

## No spoilers

Justin plays alongside this page and avoids spoilers: "part of why I'm doing
this is to make sure I can avoid spoilers". Anything past his progress
(Personas, Social Links, events, requests) stays hidden by default, and
showing it is his choice. The schedule makes sure he doesn't miss things.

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

## Page comments

Justin's comments on the published page come to chat from the watcher. Chat,
Coder or a coder agent resolves a thread as soon as its ask is in hand:
briefed, put in the backlog, or built. Open threads are only the ones nobody
has picked up yet.

## Screenshots on UI PRs

Every PR that changes what the page shows carries before and after
screenshots in its description before it goes ready. His words: "you need to
put screenshots on your PRs. the code is all slop until we do more work on
it". Upload them through the Claude-driven Chrome, which is signed in to
GitHub; they never go in the repo.

## Migrated from the Duet handoff

These sections were migrated from the handoff received from the Duet-based
code agents that built the first version. They describe what those agents
did and what they were told, not decisions Justin has confirmed here: check
with him before treating any of it as settled.

### Publishing

The page deploys as the Claude artifact `B9akACnz46WBuvT8Cg853i`
(<https://claude.ai/artifact/B9akACnz46WBuvT8Cg853i>; the artifact tools take
the slug `522e21df-0cd2-496e-a0b5-ca597ba11155`). It is built from
`dist/index.html` and published as a new version of that artifact, never as a
new one. Keep runtime contract 0.2.110 and the `db` and `user` capabilities
the saving code uses.

Read the claude-artifacts guide's pages topic before the first publish of a
session. Ask Justin before every publish: it replaces what he plays with.

### How he plays it

The page sits next to the game on an iPad Pro 11", in both orientations, and
sometimes on an iPhone; it uses the space well on all three.

It has a dark theme with Arcana-coloured accents, and the colours stay the
same across tabs (per Arcana, per activity). Each tab's settings sit behind a
button in the header.

Checking something off shrinks its text for 2 seconds, then it goes, so he
can uncheck it in that time. There is no Undo popup, and the item he's
looking at stays where it is on screen as items fold away.

Fuse inputs autocomplete Persona names. Anywhere he'll see it, the page says
"checked off", never the past tense of "tick".

### Game data

Never invent a number or a URL. Where sources disagree, the page says so in
the Guide rather than picking one. The schedule follows PowerPyx's 100%
walkthrough for sequencing only, with no boss strategies.

### Reviews and tests

Reviews and tests cover only the change being made: its diff and its own
test, not the whole tool, unless he asks. Reviews look for real problems
(things that break, lose his data or give wrong results), not niche edge
cases, and briefs give reviewers the same scope. Don't run the year replay or
a full `make test` for a change unless he asks.

"3x3" means up to 3 review rounds with Opus, then up to 3 with Fable, fixing
between rounds. The cap is a hard stop for every tier, even while he's away:
if a tier still finds problems after 3 rounds, stop and wait for him.
