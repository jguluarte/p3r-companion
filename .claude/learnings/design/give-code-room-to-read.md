# Give code room to read

Whitespace shows a reader which lines belong together. A blank line between
two groups of lines says "one step ends here, the next begins"; a group with
no break says "these go together". Code with no breaks makes the reader find
the steps themselves, every time they read it.

The owner, on code written here: "the code you're generating is still too
dense. you need to learn how to more appropriately use whitespace to visually
separate things. There isn't any strict guidelines that I can give you about
my rhyme and reason that hold up universally (unfortunately)". So this lesson
is taught by example: dense code from here, his code from dos2-skills beside
it, and what his spacing is doing in each. Read them for the judgment, not
for rules to count.

A formatter doesn't do this. Prettier, which this repo runs, keeps a blank
line where you put one and never adds one. Where the breaks go is the
writer's decision.

## Dense: a fusion method from here

From a refactor of this Persona 3 Reload companion's fusion code (PR #53,
closed). It decides what two Personas fuse into:

```js
fuse(first, second, leftOut = new Set()) {
  if (first === second) return null;
  const result = this.specialPairs.find(
    (special) =>
      special.rec.includes(first.n) && special.rec.includes(second.n),
  );
  if (result) return new Fusion({ first, second, result, special: true });
  const arcana = this.chart.arcanaOf(first, second);
  if (!arcana) return null;
  const candidates = this.normalResults
    .get(arcana)
    .filter((persona) => !leftOut.has(persona))
    .filter((persona) => persona !== first && persona !== second);
  return first.a === second.a
    ? this.#fuseSameArcana(first, second, candidates)
    : this.#fuseAcrossArcana(first, second, candidates);
}
```

It has five steps: a Persona can't fuse with itself; a special recipe wins; the
chart gives the Arcana; the candidates are that Arcana's Personas, minus some;
and the rule differs for one Arcana or two. There are no breaks between them, so
the reader has to find each step by reading every line. The fields make it
worse: `n`, `a`, `l`, `rec` for name, Arcana, level and recipe. The owner said
of that file that "the short names also make it difficult to understand", and of
the tests here that they were a "little more dense than I tend to like".

## His code

All three are from dos2-skills (`~/code/dos2-skills`), his earlier game tool,
a filterable list of Divinity: Original Sin 2 skills, shown as he wrote them.

### Fields grouped by what they describe

The schema each skill in the data is checked against
(`src/js/skill/schema.js`):

<!-- prettier-ignore -->
```js
export const Schema = z.object({
    name: z.string(),
    effect: z.string(),
    url: z.url({ hostname }).optional(),

    primary_tree: z.enum(ALL_TREES),
    secondary_tree: z.enum(NON_SUMMONING_TREES).optional(),
    investment: z.int().min(1).max(5),

    ap_cost: cost(AP_MAX),
    sp_cost: cost(SP_MAX),

    cooldown: z.int().min(0),
    range: z.string().regex(/^(Self|PB AoE|All allies|\d+(\.\d+)?m)$/),

}).refine((skill) => validateSkillTrees(skill), {
    error: `'primary_tree' is incompatible with 'secondary_tree'`,
```

Nothing here is a step; it's a list. He still breaks it, into what a skill
is (name, text, link), what it needs (trees and how many points), what it
costs, and how it plays. A reader looking for costs finds a block, not a
line among eleven. The blank line before `.refine` sets the rule apart from
the fields it checks.

### A method in steps

How a skill is placed when sorting by the trees the user searched for
(`src/js/sorting.js`):

<!-- prettier-ignore -->
```js
treeFor = (skill) => {
    if (!this.filter.isActive()) return skill.primaryTree;

    const searchTerms = [this.filter.primary, ...this.filter.any];

    if (searchTerms.includes(skill.primaryTree)) {
        return skill.primaryTree;
    }

    return searchTerms.toSorted().find(
        (term) => term && skill.has(term)
    );
};
```

Four lines of logic, four blocks. The guard stands alone: no search, no
work. Then what the search is. Then the easy answer, with room. Then the
fallback. Each blank line is where the question changes. Compare the fusion
method above, which has about the same number of steps in one block.

The sort beside it gives two parallel lines their own group, then the
comparison:

<!-- prettier-ignore -->
```js
sort = (a, b) => {
    const aTree = this.treeFor(a) ?? '';
    const bTree = this.treeFor(b) ?? '';

    return aTree.localeCompare(bTree);
};
```

Even in a three-line body, the break separates "get the two values" from
"compare them".

### Tests: the case, then what must be true

From the skill card's tests (`src/components/test/skill-card.test.js`):

<!-- prettier-ignore -->
```js
it('renders name as a link when url is present', () => {
    skill.url = testUrl;
    const card = renderCard(skill);
    const link = card.querySelector('skill-name a');

    expect(link).not.toBeNull();
    expect(link.href).toBe(testUrl);
    expect(link.textContent.trim()).toBe(skill.name);
    expect(card.querySelector('skill-name span')).toBeNull();
});
```

The first group builds the case, the second says what must hold. And from
the schema's tests (`src/js/skill/test/schema.test.js`), he lines up two
assignments so the one thing that differs between them stands out:

<!-- prettier-ignore -->
```js
skill.primary_tree   = SUMMONING;
skill.secondary_tree = WARFARE;

expect( () => Schema.parse(skill) ).toThrow(ZodError);
```

The spaces inside `expect( () => ... )` set the function off from the call
around it. Spacing within a line does the same job as blank lines between
them.

## The fusion method, given room

The same method with its steps broken out and its fields named. Spacing and
names only: the fusion design itself is still open (see
`../working/understand-the-need-before-the-solution.md`).

```js
fuse(first, second, leftOut = new Set()) {
  if (first === second) return null;

  const special = this.specialPairs.find(
    (persona) =>
      persona.recipe.includes(first.name) &&
      persona.recipe.includes(second.name),
  );

  if (special) {
    return new Fusion({ first, second, result: special, special: true });
  }

  const arcana = this.chart.arcanaOf(first, second);
  if (!arcana) return null;

  const candidates = this.normalResults
    .get(arcana)
    .filter((persona) => !leftOut.has(persona))
    .filter((persona) => persona !== first && persona !== second);

  return first.arcana === second.arcana
    ? this.#fuseSameArcana(first, second, candidates)
    : this.#fuseAcrossArcana(first, second, candidates);
}
```

The chart lookup and its guard stay together, because the guard is about that
lookup. That's the kind of call there's no rule for: lines that answer one
question share a block.

## Noticing the drift

A method of more than a few lines with no blank line in it. A block where
you can't point to where one step ends. A list of fields or constants with
no grouping. Fields named by one letter. Before handing code over, read it
once only for its shape: can you see the steps without reading the words?
