# Start with Svelte, so the model and the view are separate

## The situation

The first version of this companion drew the page by hand from one script,
`src/js/app.js`. HTML is built as strings and put in with `innerHTML` in 24
places, and 49 event listeners are wired up by hand. After any change, one
function, `paintNow` (about 190 lines), redraws what might have moved:

```js
function paintNow() {
  routeOwnCompute();
  ...
  for (const [id, b] of boxes) {
    b.checked = state.done.has(id);
    const lab = b.parentElement;
    lab.classList.toggle("x", b.checked);
```

The checked-off state and the Persona marks (`state` and `PT`) are read on
about 160 lines. Nothing says which part of the page depends on which piece
of state, so every change goes through the one repaint, and drawing, game
rules and saving sit in the same functions.

## What the owner asked for

"Make sure there's a lesson about using svelte from the beginning." What it
gave him in his earlier tool, dos2-skills: "It separated the model from view
code -- that is really important." And of its `src`: "there is a clean
distinction between the js, the svelte components, css, data....they all
have a specific place where they go, and how they're handled. This also shows
how each thing is loaded from data into the app."

He got there step by step in dos2-skills too: a plain script, then ES
modules, then a bundler, then Svelte. The lesson is to start at the end of that path.

## What dos2-skills looks like

Svelte is a compiler for UI components. A component is a `.svelte` file with
a script and the markup it draws. Svelte 5 marks reactive values with
"runes", which are calls the compiler rewrites; four do the work here.

### The layout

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

Data, model, view and styles each have one place. Tests sit in a `test/`
folder beside what they test.

### Data in, through a schema, into a domain class

The YAML is imported raw by the bundler and parsed once:

```js
import skillsYaml from "@data/skills.yaml?raw";
const allSkills = jsyaml.load(skillsYaml).map(Skill.fromYAML);
```

A zod schema checks each entry and turns file names into code names
(trimmed):

```js
export const Schema = z
  .object({
    name: z.string(),
    primary_tree: z.enum(ALL_TREES),
    investment: z.int().min(1).max(5),
    ap_cost: cost(AP_MAX),
  })
  .transform(/* snake_case to camelCase */);
```

The domain class is made only from checked data:

```js
export class Skill {
  static fromYAML(yaml) {
    return new Skill(Schema.parse(yaml));
  }
  has(tree) {
    return this.trees.includes(tree);
  }
}
```

### State the page reacts to: `$state`

`$state` makes a field reactive: anything that reads it updates when it
changes. The store is an ordinary class (trimmed):

```js
export class Filter {
  primary = $state(null);
  any = new SvelteSet();

  constructor() {
    const fromURL = urlState.load();
    this.primary = fromURL.primary;
    $effect(this.save);
  }

  save = () => urlState.save(this);
}
```

### Saving: `$effect`

`$effect` runs a function, notes which reactive values it read, and runs it
again whenever one of them changes. Above, `save` reads the filter, so every
change to the filter is saved to the URL without any caller asking.

### Values worked out from state: `$derived`

`$derived` is a value computed from other reactive values, recomputed when
they change and cached between:

```js
let filteredSkills = $derived(
  strategies.reduce((skills, strategy) => strategy.apply(skills), allSkills),
);
```

### A component that only draws: `$props`

`$props` gives a component the values its parent passed in. This one draws
a panel and changes the filter on a click; it holds no rules of its own:

```svelte
<script>
    let { filter } = $props();
    function onclick(tree) {
        filter.primary = filter.primary === tree ? null : tree;
    }
    const isActive = (tree) => filter.primary === tree;
</script>

<TreeFilterPanel {trees} {onclick} {isActive} />
```

The page lists the result with `{#each sortedSkills as skill}` and a
`<SkillCard {skill} />`. There is no repaint function: when `primary`
changes, `filteredSkills` recomputes and the cards that read it redraw.

## What it makes easier

The rules and the state are plain classes in `js/`, so they are unit tested
without a browser (see `../code/rules-run-without-the-page.md`). A change
shows everywhere that depends on it, and only there, because Svelte tracks
what reads what; nobody writes or maintains a `paintNow`.

## Its limits

Svelte separates the model from the view; it does not decide what the model
is. The domain classes still need naming and cutting (see the `code/`
write-ups). Breaking the page into components is deliberate design too: the
owner was "very intentional and methodical about how I broke the svelte bits
up". Components cut carelessly become many small `paintNow`s.

A page with no state that changes while it's open doesn't need it. Every
companion tool so far has a checklist or filters, so this one did.

## In this repo

Moving this companion to Svelte is planned and not built at the time of
writing. Start the next game's tool with it, on top of
`modules-and-a-bundler-from-the-first-commit.md`.
