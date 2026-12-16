# Write testable code

Write each piece so it can be tested on its own: it takes plain inputs,
returns plain answers, and reaches for nothing it wasn't given. Testability
is a property of the design, not something arranged at test time. When a test
needs half the app faked to run one rule, the code is saying its pieces
aren't separate, and the fix belongs in the code, not in the test harness.

The test framework this depends on is in
`start-with-a-full-test-framework.md`.

## What it looks like: dos2-skills

In dos2-skills (`~/code/dos2-skills`), the owner's earlier game tool, each
filter on the skill list is a small strategy class. It is given the user's
filter when it's made, and `apply` takes a list of skills and returns a list
of skills (`src/js/strategy.js`, trimmed):

<!-- prettier-ignore -->
```js
class Strategy {
    apply(skills) {
        return this.shouldApply()
            ? this.execute(skills)
            : skills;
    }
}

class FilterStrategy extends Strategy {
    constructor(filter) {
        super();
        this.filter = filter;
    }
}

export class PrimaryFilter extends FilterStrategy {
    shouldApply = () => !!this.filter.primary;
    execute = (skills) => skills.filter( (s) => s.has(this.filter.primary) );
}
```

The strategy only reads the filter's fields, so its test hands it a plain
object with those fields, and a few skills built from the schema
(`src/js/test/strategy.test.js`, trimmed):

<!-- prettier-ignore -->
```js
function filter(overrides = {}) {
    return {
        primary: null,
        any: new Set(),
        singleClass: null,
        source: null,
        isActive: () => !!(overrides.primary || overrides.any?.size),
        has: (t) => [overrides.primary, ...(overrides.any ?? [])].includes(t),
        ...overrides,
    };
}
```

<!-- prettier-ignore -->
```js
it('filters to skills matching primary tree', () => {
    const f = new PrimaryFilter(filter({
        primary: PYROKINETIC,
    }));

    expect(f.apply([pyroSingle, warfareSingle]))
        .toStrictEqual([pyroSingle]);
});
```

No page, no store, no browser. The test is the size of the rule.

## What happened here

The first version of this Persona 3 Reload companion was one inline script. Its
fusion rules (which two Personas make which) lived in [`fusion.js`][1], which
the build spliced into the middle of that script, sharing its variables, with
references running both ways and `typeof` guards for names that might not exist
yet.

To test fusion, [`tests/lib/harness.js`][2] stubbed about 15 of the page's
globals so it could run outside the page. A stub could hand fusion a fake
answer, so a test could pass against the stub rather than the real rule. The
year replay reached into the page through `eval`.

The agents here kept writing tests around that design instead of changing it
(see `do-not-build-on-a-weak-foundation.md`). Once the page's script became
ES modules, the pieces that moved got plain unit tests: the progress
questions, the Schedule's parsing, and the kinds of schedule entry, under
[`src/js/test/`][3].

The owner had met this in dos2-skills as well. A first attempt at tests
there read the untouched global script as text and ran it in Node's `vm`
module, with a hand-listed set of exports. He questioned it, and the branch
was rebuilt around real ES modules.

## Testable isn't the same as well designed

The progress class that moved out here was testable and still wrong: it
worked out every Social Link's rank by walking the whole year on every
question (see `build-with-a-framework-from-the-start.md`). A test proves a
piece gives the right answer. Whether the piece should exist in that shape
is a separate question, asked of the design.

## Noticing the drift

Stubs of globals in a test, `eval`, reading a source file as text, or a
hand-kept list of what a file exports. A rule that can only be reached by
building the page. A test that grows a setup longer than the thing it
checks. Each one means a piece is tangled with its surroundings, and the
next feature built on it will be tangled too.

## Where it stops

Some things only a browser can show: layout, real storage, a browser's own
bugs. Those get a few real-browser tests. They are the exception the unit
tests leave room for, not the way the rules get tested.

[1]: https://github.com/jguluarte/p3r-companion/blob/16db2ffd2acd113e8b57f075a3985be53875307f/src/fusion.js
[2]: https://github.com/jguluarte/p3r-companion/blob/8b0880df1f0fe9a8a2eec2dafbb2666b09b082c7/tests/lib/harness.js
[3]: https://github.com/jguluarte/p3r-companion/tree/fa4f52e683a3383e2a477590cf24d4de266ceb96/src/js/test
