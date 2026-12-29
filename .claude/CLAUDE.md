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

## Main and integration branches

Main holds only work that meets his quality bar: "I am trying to keep the
concept of `main` as sacred as I can, especially with llms involved." It is
how he balances working with agents against keeping quality.

Main is the base for all work, and the published page is built from it.

No integration branch is open.

`@storybook/sveltekit` is our own build of 11.1.0 with a fix for the page data,
in `vendor/` and kept in Git LFS. It goes once a Storybook release has the fix.

A change to the save's shape carries its migration in the same PR, so his
saved data survives every change.

A large body of work that is usable but below his bar goes on an integration
branch, named here while it's open, as
`.claude/learnings/working/keep-main-sacred-with-an-integration-branch.md`
says. It merges to main only when he says its quality is there.

## Merging

These checks hold for a PR into main or into an integration branch.

A PR reaches his review only when its diff on GitHub holds only its own
change. While it shows other work (a stale base, a stacked base not yet
merged), it stays draft and off his list: "do NOT give me PRs when they're in
that state".

His review comes first. Then it merges once the full suite (unit, lint, build,
smoke, stories) passes locally on it merged with its current base, run again
if either changes, and GitHub's four required checks pass on its head:

- `lint`, `test-unit` and `test-integration` run in CI, only once the PR is
  marked ready. A skipped check on a draft isn't a pass.
- `test-story` runs only on his Mac, whose fonts the layout tests depend on.
  `make test-story-with-gh-report` runs it and posts a pass to the PR.

`.claude/` changes go straight to main through the admin bypass. A PR never
does: agents don't use `--admin` or any other bypass to merge one.

## Page comments

Justin's comments on the published page come to chat from the watcher. Chat,
Coder or a coder agent resolves a thread as soon as its ask is in hand:
briefed, put in the backlog, or built. Open threads are only the ones nobody
has picked up yet.

## Seeing UI changes

A PR that changes what the page shows needs no screenshots, as long as he can
see it in a browser: "screenshots aren't needed as long as I can see a browser
preview". When he asks about one, build it and give him its link, never open
it, as "Showing him pages" in `~/.claude/CLAUDE.md` says.

## How the page is tested

Most behaviour gets unit tests that run without a browser: "we shouldn't
require full playwright tests for everything."

`make test-smoke` opens the page that ships in a real browser, before a
deploy. `make test-integration` runs the same tests on a page built from the
small set of test data. Whether Storybook makes them unneeded is open with
him.

The data tests check the full data: "it makes sure everything fits where it is
supposed to". Fixtures and stories load from the YAML, the earliest game data
there is and only enough for the test. Hand-built data is only for a branch
changing something not yet in the schema or data, and only temporarily.

### Stories

Each story is one variation of a component's state, and earns its place by
looking different; a check that only proves logic is a unit test. He picks the
size himself from the toolbar's viewport menu.

A story is a test, so a PR isn't ready while any story fails.

A story's name says what is unique about it, as literally as the condition
that makes it, such as "setting.showCompleted = true;". No Default story is
needed. A component with several kinds of story groups them in nested folders.

A story of a page's full content shows the page's header above it; a story of
a single component doesn't.

### Layout tests

Any check an agent would otherwise repeat by hand, such as looking at a view,
is a test instead: "That way it isn't "manually checking things"". How a view
lays out is one: a name that wraps or clips, elements that overlap.

Only the layout tests have a story per device, for the three he has: his
iPhone, his 11" iPad Pro, and the computer, with no size set. "I never wanted
the "in between" layouts tested." No tag or name describes a width.

They are `TestCase` classes, `unittest`'s shape, with a `test_` method for each
thing checked. The matchers in `src/components/stories/layout-matchers.js` keep
the names he settled, `alignedWith` and `containedInside` included. A variable
is named for the Persona or skill it holds, such as `arsene`, since the story's
name says the point of the case.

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
- `SaveFile` owns the saved parts and their writing and syncing. Each
  top-level entry of the save is a part with its own class, such as the
  compendium, completed activities, owned DLC and the settings: "each
  top-level entry in the safe file needs its own data manager - otherwise this
  class will get unruly. They can all be in this file, though." `Game` is handed
  it and follows those parts: "game should be able to rely on the storage
  being stateful, so it just listens to changes on specific cached componets.
  But that other storage object actually manages writing and syncing and
  everything."
- A saved setting lives on the save's `Settings` part and is read as
  `game.settings.<name>`, never as a field of `Game` or `SaveFile`: "might be
  better under another object though, `game.settings.foo`".
- Settings that belong together, such as ones with a switch that turns them
  all on, are a nested part of `Settings`, and the Settings page shows them
  through a component of their own: "I think this should probably be a nested
  setting component, too. Since there is a way to turn all on with a different
  toggle. Similarly, that sub-setting pane should have its own component that
  Settings uses (that way we can keep grouped settings together neatly, too."
- `Game` owns availability: "`game.personas` needs to be an array of personas
  available in the game." A route only narrows that list further, as a search
  does.
- `Game` wraps the parts' answers together and leaves the work to the part
  that holds the data: "It is the sort of place where we wrap things
  together... I think it not owning all of the implementation bits as much
  helps to make it easier to understand."
- The compendium owns fusion: "fusions belong to both persona and the
  compendium", but "A persona shoudln't know the chart." A Persona knows its
  special recipe, and "the compendium can still get that from the persona
  when asked. then it can respect if I have unlocked them or not." What's
  hidden by default can be shown on one page by a parameter, "kinda like the
  skill detail page where I can show hidden recipes".
- A search or filter shapes the one derived value the page reads, never a
  second value beside it: "it should affect the derived `personas` value that
  is used below. Not into a `listed` like you've done."

## While he refactors

He reworks the core design himself, on a branch of his own in the main
checkout: "there have been a number of bad designs that I've let
slip by and I need to fix them before we can get any farther."

Chat is his personal code agent on that branch. Coder runs cleanups behind
it: "I have been finding enough specific things that I can have you cleanup
behind the scenes". Chat sends Coder each one in his words. A rename or very
basic refactor gets no review from him: "just do it and merge it once it is
done."

Coder keeps his checkout current with main after each merge, without waiting
for a go: "always make sure i'm kept up to date". It runs
`git pull --rebase --autostash`, and on any conflict stops and leaves the
checkout untouched. Then chat tells him to reload: "make sure Chat tells me
when to reload, or if I need to save changes to something first". Anything
beyond keeping it current with main still needs his go.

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
