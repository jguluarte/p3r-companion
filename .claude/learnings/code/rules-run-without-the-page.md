# Keep the game's calculation rules runnable without the page

## The situation

The companion does real calculations: what two Personas fuse into, and which
Personas are still locked by the player's progress. In the first version all
of it lived in the page's one inline script, next to the code that draws the
page.

## What it cost

Logic tangled with drawing can only be tested by driving the whole page. The
first tests did exactly that: probes in `tests/` load the built page in jsdom
or a real browser and click through it. The full year replay took over ten
minutes, and a failing probe points at a page, not at the rule inside it.

This lesson was recorded from an inventory of the codebase, not from a
specific failure; what is known is the shape of the code and the tests.

## The better answer

Put each rule in a module that takes plain inputs and returns plain answers,
with unit tests beside it that run without a browser. This repo started
doing that once the page's script became ES modules (see
`a-cheap-mechanism-is-not-the-real-structure.md`): `GameState`, the
Schedule's parsing and the line kinds now have unit tests under
`src/js/test/`. Fusion has not moved yet at the time of writing; a first
attempt was closed because the feature needs planning first (see
`../project/understand-the-use-before-the-algorithm.md`).

## When it applies

From the first commit of the next tool: any rule the game defines (fusion,
crafting, drop rates, unlock conditions) gets its own module. Drawing code
calls it. Tests that need a real browser are kept for what only a browser can
show.
