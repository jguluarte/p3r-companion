# State remembers

## The situation

In Persona 3 Reload, a Social Link is a bond with a character, tied to one
Arcana (a Persona's suit), with ranks 1 to 10. The companion works out each
Social Link's rank from what the owner has checked off on the Schedule (a
day-by-day checklist): an item like `Story event → Fool 1` sets the Fool's
rank to 1 when checked. The Social tab shows every unlocked link's rank.

## What was built first

`GameState` answers questions about progress (source: PR #47):

```js
rank(arcana) {
  const ranks = this.#lines
    .filter((line) => this.#checked.has(line.id))
    .map((line) => this.#rankSetBy(line, arcana));
  return Math.max(0, ...ranks);
}
isUnlocked(arcana) { return this.rank(arcana) > 0; }
isMaxed(arcana) { return this.rank(arcana) === GameState.MAX_RANK; }
```

Every call walks all 807 schedule lines. Every other method calls `rank`, and
the Social tab builds a new `GameState` each time it draws. It was the
simplest thing that gave correct answers, and correct answers were what the
move was checked against.

## What was wrong with it

The name promises memory and the class has none. The owner: "The reason we
call it STATE is because we want it to remember....not recalculate every
time." And on cost: "On a phone, looping over hundreds of things multiple
times might not be the fastest", and "it'll slow down as things progress".
The page runs on an iPad or iPhone beside the game.

## The better answer, still open

He named two options and hasn't chosen; he says he doesn't know the right
way yet. One: build the state once when the page loads from the saved data,
then keep it current in memory as items are checked off (the app may own
that). Two: make each question narrow, for example looking only at the
checked lines of one Arcana instead of every line. Neither is built at the
time of writing.

## Recognising it again

When a class is named for state (progress, inventory, game state) but every
method derives its answer from raw data on each call, it is a calculator
wearing a state's name. Ask what changes, when, and who knows it changed;
that is where the state should be updated.

## When it doesn't apply

Deriving on demand is fine when the data is small and the question is rare.
The cost here comes from the size of the year's checklist, the number of
questions per draw, and a phone running it.
