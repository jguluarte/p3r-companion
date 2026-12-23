# Design intentional components

Each piece of the code exists for a reason a reader can see, and its kind
says what it is. A class tells a reader "this is a thing with properties of
its own, state, or behaviour". A constant and a function say "a fixed fact,
and a question about it". A private function says "a step only its owner
needs". An `import` says "this file depends on that one". When a piece's kind
doesn't match what it is, the reader is misled before they've read a line of
its body.

None of this is "fewer classes" or "more classes". The owner: "It's about
identifying the appropriate balance between readability, knowability, and
maintainability. And if the layers make that easier, or harder. Sometimes it
might be a tossup -- either path could be fine."

## What it looks like: dos2-skills' components

The owner was "very intentional and methodical about how I broke the svelte
bits up" in dos2-skills (`~/code/dos2-skills`), his earlier game tool, a
filterable list of Divinity: Original Sin 2 skills. Its settings have two
filters that each show a row of skill-tree buttons. They differ only in what a
click does and which buttons are active, so the row is one component, and
each filter is a small component that gives it those two answers.

The shared row (`src/components/settings/_treePanel.svelte`). The leading
`_` marks it as a part of the settings, not something the page uses directly:

<!-- prettier-ignore -->
```svelte
<script>
    let { title, trees, isActive, onclick, disabled = false } = $props();
</script>

{#snippet button(tree, active)}
    <button class:active {disabled} onclick={() => onclick(tree)}>
        {tree}
    </button>
{/snippet}

<panel>
    <span>{@render title()}</span>

    <buttons>
        {#each trees as tree}
            {@render button(tree, isActive(tree))}
        {/each}
    </buttons>
</panel>
```

The filter for a primary tree, which allows one at a time
(`src/components/settings/PrimaryFilter.svelte`):

<!-- prettier-ignore -->
```svelte
<script>
    import { ALL_TREES as trees } from '@constants';
    import TreeFilterPanel from '@components/settings/_treePanel.svelte';

    let { filter } = $props();

    function onclick(tree) {
        filter.primary = filter.primary === tree ? null : tree;
    }

    const isActive = (tree) => filter.primary === tree;
</script>

<TreeFilterPanel {trees} {onclick} {isActive}>
    {#snippet title()}
        Primary <hint>(select up to one)</hint>
    {/snippet}
</TreeFilterPanel>
```

Its sibling, `AnyFilter.svelte`, toggles trees in a set instead. Each
component has one reason to exist, and a reader can say what it is from its
name and its props.

The model follows the same judgment. The filters there vary by kind, so each
kind is a class, `PrimaryFilter`, `AnyFilter` and the rest, sharing one
method, `apply(skills)` (shown in `../foundation/write-testable-code.md`).

## What happened here

Three pieces in this Persona 3 Reload companion had the wrong kind.

### A fixed table with one lookup, made a class

Every Persona belongs to an Arcana (a suit of the game's tarot), and a fixed
chart says which Arcana two Arcana fuse into. When the fusion code moved out
of the page's one script (PR #53, closed), the chart became a class:

```js
class ArcanaChart {
  constructor(arcana, chart) {
    this.arcana = arcana;
    this.chart = chart;
  }
  arcanaOf(first, second) {
    const row = this.chart[this.arcana.indexOf(first.a)];
    const index = row[this.arcana.indexOf(second.a)];
    return index < 0 ? null : this.arcana[index];
  }
}
```

The owner: "I think this class is really just a function and a static 2d
array. When you turn this into a class it makes me think it is an object
which has properties to it." His sketch of what it is (sketch code: it shows
intent, not exact JavaScript):

```js
// load this once
const ARCANA_CHART = load_arcana_chart();

// we pass in the arcana values, not the persona it comes from
function mix_arcana(first, second):
    return ARCANA_CHART[first]?.[second] ?? null;
```

Note the argument change too: the lookup takes two Arcana, because that is
all it needs. And his wider point on the same code: "I think you
overcorrected too hard on using classes. It's definitely better than your
usual functional programming style....but....still, you're not very good at
identifying the appropriate domain divisions yet."

### A short-lived reading step, made a class

The Schedule, a day-by-day checklist, is read from a text file with rows like
`4/9|M|Stay awake in class`. Reading one row got its own top-level class,
`Row`, that lived only while the file was read: the reader built them, sorted
them, turned each into checklist entries, and dropped them. As a top-level
class it read as a domain object, something the app has and passes around.

The owner was clear this is a judgment for this case: "this is not a
universally true statement. It is true in this case, because what it means to
read and process one a line from the csv file is simple and
straightforward." The class doing the reading was small, so reading a row
becomes a private function of it, returning a plain object:

```js
class Timeline {
  #readRow(text) {
    const [date, slot, items] = text.split("|");

    return {
      date,
      slot,
      items: items.split(";").map((item) => item.trim()),
    };
  }
}
```

He also named an inner class as an option, because it tells readers the
helper's scope is its owner. JavaScript makes plain objects cheap, so a
record doesn't need a class.

### Code that looked like modules and wasn't

To unit test a piece of the page's one script, the piece had to be a file
tests could import. It was written as an ES module, with `import` and
`export`, and the build deleted that syntax with a regular expression before
pasting it into the page (PR #48, closed):

```python
MODULE_SYNTAX = re.compile(r'^import .*\n|^export ', re.MULTILINE)
```

It was offered as efficient: two lines, and the built page came out
byte-identical. But the imports were true only in the tests. In the page,
the order the build pasted files in did the real work, and a reader trusting
the `import` lines would be wrong about how the page runs. The owner: "I
actually think it is a bad design. It seems lazy....whereas you're selling it
as efficient".

Real ES modules, bundled by esbuild into the one script the page ships with
(PR #50), made the imports true everywhere. With a framework from the start
(`../foundation/build-with-a-framework-from-the-start.md`) the question never
comes up.

## Noticing the drift

Ask of each piece: what does an instance hold that another instance
wouldn't? If there will only ever be one, built from constant data, with one
method, it is a constant and a function. Who else ever sees this piece? If
only its owner, it may be a private function. Is what the code says (its
imports, its names, its kind) true where it runs? A small mechanism that
makes two worlds agree (stripping syntax, rewriting text, a hand-kept list of
exports) usually covers for a missing structure.

## Where it stops

A helper with real behaviour of its own, or one several parts of the app
pass around, may deserve a class. A thing that varies by kind gets a class
per kind. And when either path reads about the same, either is fine.
