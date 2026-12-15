# Build with a framework from the start

A companion tool has state that changes while it's open: a checklist he checks
off, filters he sets, progress that's saved. Start it on a UI framework from the
first commit: Svelte, as in his earlier tool. The framework gives each kind of
thing a place (data, model, view, styles), and it tells you exactly when a value
changes, so values can be captured once and kept instead of worked out again on
every question.

The owner's steer: "build with a framework from the start. consider dos2's
svelte pattern".

## What it looks like: dos2-skills

dos2-skills (`~/code/dos2-skills`) is the owner's earlier game tool: a
filterable list of the skills in Divinity: Original Sin 2. It is the model to
start from.

Svelte is a compiler for UI components. A component is a `.svelte` file with
a script and the markup it draws. Svelte 5 marks reactive values with
"runes", calls the compiler rewrites; four of them do the work below.

### A place for each kind of thing

```
src/
  main.js              mounts the app; nothing else
  Main.svelte          loads the data, builds the model, lays out the page
  data/skills.yaml     game facts, as data
  js/                  the model: plain classes and functions, no markup
    skill/schema.js    checks the data's shape as it loads
    skill/skill.js     the domain class made from it
    settings.svelte.js the user's choices, as reactive state
  components/          the view: each draws what its props give it
  css/                 styles
```

His words on it: "It separated the model from view code -- that is really
important." And: "there is a clean distinction between the js, the svelte
components, css, data....they all have a specific place where they go, and
how they're handled. This also shows how each thing is loaded from data into
the app." The principle underneath is in
`../design/separation-of-concerns.md`.

### Data loaded once, into domain objects

`Main.svelte` reads the YAML once and turns every entry into a `Skill`,
through a schema that checks it (the schema is shown in
`start-with-a-full-test-framework.md`):

<!-- prettier-ignore -->
```js
const settings = new Settings();
const { filter } = settings;

const allSkills = jsyaml.load(skillsYaml).map(Skill.fromYAML);
```

### State that knows when it changed: `$state`, `$effect`

`$state` makes a field reactive: anything that reads it is told when it
changes. `SvelteSet` is a `Set` that does the same. The user's filter is an
ordinary class built from them (`src/js/settings.svelte.js`, trimmed):

<!-- prettier-ignore -->
```js
export class Filter {
    primary = $state(null);
    any = new SvelteSet();

    singleClass = $state(TRI_STATE.YES);
    source = $state(TRI_STATE.YES);

    sorting = $state([]);

    constructor() {
        const fromURL = urlState.load();

        this.primary = fromURL.primary;
        this.singleClass = fromURL.singleClass;
        this.source = fromURL.source;
        this.any = new SvelteSet(fromURL.any);

        $effect(this.save);
    }

    save = () => urlState.save(this);
}
```

`$effect` runs a function, notes which reactive values it read, and runs it
again whenever one of them changes. `save` reads the filter, so every change
to the filter is saved to the URL without any caller asking.

### Values worked out from state, and kept: `$derived`

`$derived` is a value computed from reactive values. It is cached, and
worked out again only after one of the values it read has changed:

<!-- prettier-ignore -->
```js
let filteredSkills = $derived(strategies.reduce(
    (skills, strategy) => strategy.apply(skills), allSkills
));
```

### Components that only draw: `$props`

`$props` gives a component what its parent passed in. This one changes the
filter on a click and holds no rules of its own
(`src/components/settings/PrimaryFilter.svelte`, script part):

<!-- prettier-ignore -->
```js
let { filter } = $props();

function onclick(tree) {
    filter.primary = filter.primary === tree ? null : tree;
}

const isActive = (tree) => filter.primary === tree;
```

The page lists the result with `{#each sortedSkills as skill}` and a
`<SkillCard {skill} />`. Nothing redraws the page by hand: when `primary`
changes, `filteredSkills` is worked out again, and the cards that read it
redraw.

## What avoiding it cost here

The first version of this Persona 3 Reload companion was built by another
agent system without a framework (how that happened, and why it persisted, is
in `do-not-build-on-a-weak-foundation.md`). Each of these took real work to
undo, and none of them would have existed on Svelte.

### One script with shared globals

The whole page was one inline script, its pieces sharing variables. No piece
could be imported on its own, so no piece could be unit tested on its own
(see `write-testable-code.md`).

### HTML built as strings

Markup was built as strings and put in with `innerHTML` in 24 places, with 49
event listeners wired up by hand.

### A hand-written repaint

After any change, one function of about 190 lines, `paintNow`, redrew
whatever might have moved:

```js
function paintNow() {
  routeOwnCompute();
  ...
  for (const [id, b] of boxes) {
    b.checked = state.done.has(id);
    const lab = b.parentElement;
    lab.classList.toggle("x", b.checked);
```

The checked-off items and the Persona marks were read on about 160 lines.
Nothing said which part of the page depended on which value, so every change
went through the one repaint.

### Splitting into modules afterwards

Turning the one script into modules took a run of PRs (#47 to #51): the
style sheet moved out, then the first classes, then a rejected shortcut that
faked modules with a regex (see `../design/design-intentional-components.md`),
then real ES modules bundled by esbuild into the one file the page ships as.
A framework project is modules from its first file, and its bundler comes
with it.

### Values worked out again on every question

A Social Link is a bond with a character, tied to one Arcana (a suit of the
game's tarot), with ranks 1 to 10. The page worked out each link's rank from
what was checked off on the Schedule, a day-by-day checklist of the game's
year:

```js
rank(arcana) {
  const ranks = this.#lines
    .filter((line) => this.#checked.has(line.id))
    .map((line) => this.#rankSetBy(line, arcana));
  return Math.max(0, ...ranks);
}
```

Every call walked all 807 lines of the year. The class's other questions
(unlocked? maxed?) each called `rank` again, and the Social tab built a new
one every time it drew. The page runs on an iPad or iPhone beside the game.

## Capturing values instead of recalculating them

The owner's correction on that last one: it is about "intentional design and
capturing values. And not lazily recalculating them each time. recalculating
might be fine....but it needs to be gated somehow. svelte gives us those
events very neatly :)"

A sketch of the shape, not built here yet. What's checked off is a
`SvelteSet` of schedule entry ids, saved whenever it changes:

```js
export class Progress {
  checkedOff;

  constructor(saved) {
    this.checkedOff = new SvelteSet(saved);

    $effect(this.save);
  }

  save = () => storage.save("checked-off", [...this.checkedOff]);

  isCheckedOff(entry) {
    return this.checkedOff.has(entry.id);
  }
}
```

A Social Link finds the schedule entries that raise it once, when the data
loads, and its rank is a `$derived` over those entries alone:

```js
export class SocialLink {
  rank = $derived.by(() => {
    const reached = this.rankUps.filter((entry) =>
      this.progress.isCheckedOff(entry),
    );

    return Math.max(0, ...reached.map((entry) => entry.rank));
  });

  constructor(arcana, rankUps, progress) {
    this.arcana = arcana;
    this.rankUps = rankUps;
    this.progress = progress;
  }
}
```

The gate is Svelte's. The rank is worked out from a handful of entries, not
the year, and only after something is checked off, never because the page
drew. A component showing it redraws only when the number itself changes.
`../design/let-good-design-remove-the-problem.md` follows the same idea
further.

## What starting with it should help with

The rules and the state are plain classes in `js/`, so they are unit tested
without a browser. Nobody writes or maintains a repaint. There is no
one-script phase to split up later. Each value has a clear moment it
changes, so it can be kept instead of recomputed. And every new file has an
obvious folder.

## Noticing the drift

You are drifting when you write a function that redraws everything that
might have changed, build markup in a string, or answer a question from raw
data inside a getter that drawing code calls. "I'll add the framework once
it grows" is the same drift: these tools always grow, and the retrofit is
the expensive part.

## Where it stops

Svelte separates the model from the view; it doesn't decide what the model
is. The domain classes still need cutting and naming
(`../design/separation-of-concerns.md`,
`../design/name-things-for-what-they-are.md`), and breaking the page into
components is design too: the owner was "very intentional and methodical
about how I broke the svelte bits up"
(`../design/design-intentional-components.md`). Components cut carelessly
become many small repaints.

A page with nothing that changes while it's open doesn't need one. Every
companion tool so far has had a checklist or filters.
