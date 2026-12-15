# Keep the game's calculation rules runnable without the page

## The situation

The companion does real calculations: what two Personas fuse into, and which
Personas are still locked by the player's progress. In the first version,
built by another agent system, all of it lived in the page's one inline
script. `fusion.js` was spliced into the middle of that script at build
time, sharing its variables, with cross-references both ways and `typeof`
guards for names that might not exist yet.

## What it cost

The rules couldn't run on their own, so testing them meant faking the page.
`tests/lib/harness.js` stubbed about 15 of the page's globals so fusion
could run outside it, and a stub could hand fusion a fake answer, so a test
could pass against the stub rather than the real rule. The year replay
reached page internals through `eval`.

These were findings from reading the code in an inventory of the first
version, not a bug he reported.

## The better answer

Each rule in a module that takes plain inputs and returns plain answers,
with unit tests beside it that run without a browser. This repo started
doing that once the page's script became ES modules (see
`a-cheap-mechanism-is-not-the-real-structure.md`): `GameState`, the
Schedule's parsing and the line kinds have unit tests under `src/js/test/`.
Fusion hasn't moved yet at the time of writing; a first attempt was closed
because the feature needs planning first (see
`../project/understand-the-use-before-the-algorithm.md`).

## When it applies

From the first commit of the next tool: any rule the game defines (fusion,
crafting, drop rates, unlock conditions) gets its own module, and drawing
code calls it. Tests that need a real browser are kept for what only a
browser can show.
