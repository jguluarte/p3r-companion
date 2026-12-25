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

`.claude/learnings/` holds the general lessons for building the next game's
tool, one write-up per lesson, in folders by kind. When something turns out
to make this kind of tool much easier to build again, write it up there for a
reader with no context: the lesson first, what it looks like done well, what
happened here as the example, and how to notice drifting from it. Where it
overlaps a lesson already there, add to that file instead.

A lesson that points at code here names it by its commit sha on main, since
the files it describes will be deleted once the tool is done.

A design decision or lesson from this repo stays in this file or in
`.claude/learnings/` while the tool is being built, and never goes up to the
user layer (`~/.claude/`); here that takes precedence over the user layer's
"When unsure, choose the user layer". The learnings get abstracted once this
tool is finished, before the next game's companion. His words: "don't escalate
up to user layer so quickly -- this is why we have lessons about building out
this repo that way we can abstract learnings after this finishes before I do
the next game companion."

## Changes to `.claude/`

Changes to `.claude/` are committed straight to main, with no PR, and never
ride inside a code PR. In his words: "keep .claude directory changes separate
moving forward. I think you can maintain those without a PR moving forward."

## Page comments

Justin's comments on the published page come to chat from the watcher. Chat,
Coder or a coder agent resolves a thread as soon as its ask is in hand:
briefed, put in the backlog, or built. Open threads are only the ones nobody
has picked up yet.

## Seeing UI changes

A PR that changes what the page shows needs no screenshots, as long as he can
see it in a browser: "screenshots aren't needed as long as I can see a browser
preview". When he asks about one, build it and show it in his Browser pane, as
"Showing him pages" in `~/.claude/CLAUDE.md` says.

## How the page is tested

Most behaviour gets unit tests that run without a browser; the component
split is what makes that possible. His words: "we shouldn't require full
playwright tests for everything. We should be able to unit test quite a bit of
things, and then augment with a smoke test, and specific things which require
a full browser". Each Storybook story is one variation of a component's state,
such as the Fusion tab selected. There are no per-size stories; he picks the
size himself from the toolbar's viewport menu: "just give me the `any size`
version and allow me to set it myself. That way each entry underneath a section
is each variation thereof". The page has no browser test; whether Storybook
makes a smoke test unneeded is open with him: "I think the smoke tests might
not be needed now that we have storybook?" The jsdom tests stay for now.

The data tests check that every data file fits where it is supposed to, once
everything is loaded: "The data tests are important now too - it makes sure
everything fits where it is supposed to - provided everything is loaded."

Fixtures and Storybook stories load from the YAML, only enough for the tests:
"I just am starting to notice the repo has bloat, and I think the fixtures are
part of it." They pick the earliest available game data, so a Social test uses
the first two bonds; names may be massaged slightly. This holds while the data
tests load every object through zod's schema without error. Hand-built data is
only for a branch changing something not yet in the schema or data, and only
temporarily. He finds the same reasonable for dos2, whose core data is static.

## The Svelte page's shape

From his reviews of the rebuild:

- The route files define the pages: "routes are _really_ where we are
  defining the pages".
- SCSS is written as `~/code/dos2-skills/.claude/scss-rebuild.md` says.
- An Arcana's colour comes from a `data-arcana` attribute, mapped in SCSS.
- Width variables are named `$page-width-<target>`.
- "Affinity" is a relationship: the component is `ElementalAffinities`,
  holding `Element`s, while the data keeps `persona.affinities`.
- The layout loads each kind of game data once, as a Map by name in the page
  data, not each page on its own.
- `Game` owns the settings and game progress, so it owns availability:
  "`game.personas` needs to be an array of personas available in the game.
  Since the settings and/or game state progress really belong to `Game`...it
  makes things like the `isAvailable` already belong to that other object."
  A route only narrows that list further, as a search does.
- A search or filter shapes the one derived value the page reads, never a
  second value beside it: "it should affect the derived `personas` value that
  is used below. Not into a `listed` like you've done."

## While he refactors

He is reworking the core design on his own branch, `svelte-activity-router`,
in the main checkout: "there have been a number of bad designs that I've let
slip by and I need to fix them before we can get any farther."

Chat is his personal code agent on that branch. Coder runs cleanups behind
it: "I have been finding enough specific things that I can have you cleanup
behind the scenes". Chat sends Coder each one in his words. A rename or very
basic refactor gets no review from him: "just do it and merge it once it is
done."

Coder never touches his checkout without his go. When merges are waiting, chat
tells him to save his changes, relays his go to Coder in his words, and Coder
updates his branch once for everything waiting. Then chat tells him to reload:
"make sure Chat tells me when to reload, or if I need to save changes to
something first".

How he works on it: he walks the chain up from zod, the YAML's way into the
app, one layer at a time. He changes the shape at an early layer to see what it
means: what breaks, how many things, and whether the next layer adapts with a
simple fix. "I expect some things to be the responsibility of an earlier
layer - many things in fact." He judges each shape where it sits, "rinse repeat until
I feel like something is ready."

A break he follows is information, not a reason the change won't work. Show
where it breaks and what each break says about the layers; don't argue for
keeping things working, and don't read an experiment as his chosen approach.

## When sources disagree

Where the sources disagree on a value, the data uses the one from the source
he trusts most, GameFAQs' guides, rather than leaving it out: "I would rather
have something in there than leave it blank". If he finds it wrong in play,
it gets fixed then.

## The README

The README says what the page is and does, not how to run it: no table of
`make` commands. His words, removing one: "I don't want this - this is too
rigid when LLMs are invovled".

## Migrated from the Duet handoff

These sections were migrated from the handoff received from the Duet-based
code agents that built the first version. They describe what those agents
did and what they were told, not decisions Justin has confirmed here: check
with him before treating any of it as settled.

### Publishing

The page deploys as the Claude artifact `B9akACnz46WBuvT8Cg853i`
(<https://claude.ai/artifact/B9akACnz46WBuvT8Cg853i>; the artifact tools take
the slug `522e21df-0cd2-496e-a0b5-ca597ba11155`). It is built into `dist/`
and published as a new version of that artifact, never as a new one. Keep
runtime contract 0.2.110 and the `db` and `user` capabilities the saving code
uses.

Read the claude-artifacts guide's pages topic before the first publish of a
session. Nothing new is published before the switch after phase 2: "after
phase 2 we can change what is deployed. That is my usability MVP." From the
switch, the page follows main without asking him: Coder decides when to run
`/deploy` after his approved PRs merge and the whole suite passes on main. With
several PRs in flight, it waits until they merge and deploys them together.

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
"checked off", never the past tense of "tick". The control that shows what's
done says "Show completed" and "Hide completed", his words on #113.

### Game data

Never invent a number or a URL. The schedule follows PowerPyx's 100%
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
