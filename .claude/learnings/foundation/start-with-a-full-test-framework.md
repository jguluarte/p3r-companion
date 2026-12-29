# Start with a full test framework

The first commit of a tool has a real test framework: one runner, one command
that answers "does it pass?", and tests that assert, kept beside the code
they test. Unit tests carry most of the behaviour, and a real browser is
added only for what needs one.

The owner's steer: "build with a full test framework from the beginning. see
vitest in dos2". And on the split between unit and browser tests: "we
shouldn't require full playwright tests for everything. We should be able to
unit test quite a bit of things, and then augment with a smoke test, and
specific things which require a full browser".

## What it looks like: dos2-skills

dos2-skills (`~/code/dos2-skills`) is the owner's earlier game tool, a
filterable list of Divinity: Original Sin 2 skills, built on Svelte (see
`build-with-a-framework-from-the-start.md`). Its tests run on Vitest, which
shares the build's Vite config, so tests import the same modules, aliases and
`.svelte` components the page does.

### One command

The Makefile has one test target:

```make
test:
	npx vitest run --config .config/vitest.config.js
```

and the config says where tests live and how they run
(`.config/vitest.config.js`):

<!-- prettier-ignore -->
```js
export default defineConfig({
    plugins: [svelte({ hot: false, configFile: svelteConfig })],
    resolve: {
        alias: aliases,
        conditions: ['browser'],
    },
    test: {
        environment: 'happy-dom',
        include: ['src/**/test/*.test.js'],
        setupFiles: ['src/js/test/setup.js'],
    },
});
```

Every test sits in a `test/` folder beside what it tests:
`src/js/skill/test/`, `src/components/test/`. happy-dom gives component tests
a DOM without a browser.

### The schema the data loads through

Every skill in `src/data/skills.yaml` is checked by a zod schema as it loads
(`src/js/skill/schema.js`, trimmed):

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

The same schema makes fake skills for tests: `fake(Schema)` from
zod-schema-faker builds a valid random entry, and a test sets only the
fields its point depends on.

### Data tests: everything in the file loads

`src/js/skill/test/data.test.js` loads the real data file and checks every
entry against the schema, one test per skill:

<!-- prettier-ignore -->
```js
const skills = jsyaml.load(skillsYaml);

describe("YAML file validation", () => {
    it('Data is stored as an array', () => {
        expect(Array.isArray(skills)).toBe(true);
    });

    it("Skills are found in the file", () => {
        expect(skills.length).toBeGreaterThan(0);
    });

    it('No duplicate names found', () => {
        const names = skills.map((s) => s.name);
        const dupes = names.filter((n, i) => names.indexOf(n) !== i);
        expect(dupes).toEqual([]);
    });
});

describe("skill validation", () => {
    it.each(skills)("$name", (skill) => {
        Schema.parse(skill);
    });
});
```

A typo in the data fails a test named for the skill it's in.

### Schema tests: the rules the schema holds

`src/js/skill/test/schema.test.js` checks a rule the schema enforces, from
both sides:

<!-- prettier-ignore -->
```js
describe("skill schema", () => {
    let skill;
    beforeEach(() => {
        skill = fake(Schema);
    });

    it("throws with invalid primary/secondary combinations", () => {
        skill.primary_tree   = SUMMONING;
        skill.secondary_tree = WARFARE;

        expect( () => Schema.parse(skill) ).toThrow(ZodError);
    });

    it("allows valid primary/secondary combinations", () => {
        skill.primary_tree   = SUMMONING;
        skill.secondary_tree = PYROKINETIC;

        Schema.parse(skill);
    });
});
```

### Model tests: each state in a table

A value with a few states gets a row per state
(`src/js/skill/test/skill.test.js`):

<!-- prettier-ignore -->
```js
it.each`
    ap_cost | sp_cost | expected
    ${0}    | ${0}    | ${false}
    ${1}    | ${0}    | ${true}
    ${0}    | ${1}    | ${true}
    ${1}    | ${1}    | ${true}
`("hasCost: $expected with {ap: $ap_cost, sp: $sp_cost}", (testCase) => {
    raw.ap_cost = testCase.ap_cost;
    raw.sp_cost = testCase.sp_cost;

    const skill = Skill.fromYAML(raw);
    expect(skill.hasCost).toBe(testCase.expected);
});
```

### Component tests: what a component draws

`src/components/test/skill-card.test.js` renders one component with
`@testing-library/svelte` and reads what it drew, no browser needed:

<!-- prettier-ignore -->
```js
function renderCard(yaml) {
    const skill = Skill.fromYAML(yaml);
    const { container } = render(SkillCard, { props: { skill } });
    return container.querySelector('skill-card');
}
```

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

## What happened here

The first version of this Persona 3 Reload companion came with 22 probe scripts,
[`t.js`][1] to [`t17.js`][2] and a few others, that loaded the built page in
jsdom and drove it, run by a small custom runner, [`tests/run.js`][3]. Only one,
[`save.js`][4], asserted anything. The rest printed what they found, and the
runner failed a probe only on a crash, a timeout or a page error.

So `make test` passed while the year replay checked nothing, because of a
bug in how it read its arguments. Three probes never exited, since the
page's once-a-minute timer kept the process alive, and each hung until the
runner's timeout. And jsdom couldn't see a real bug: the page sticking on
"Loading…" in browsers (fixed in PR #9) was found only in a real WebKit
browser.

The suite then grew in layers: Playwright checks in a real browser, then
Vitest unit tests beside the source. That made three runners, three ways to
run tests, and no single answer to "does it pass?".

## The shape he wants for the next one

Planning the rebuild of this page, he settled what each kind of test is for.

An object validates itself, and its unit tests show that it works and that it
fails on something invalid, with examples from early in the game. The data tests
are then general: "we're just making sure that everything loads without error."
dos2's one named test per entry suits a list of skills. In a story game, those
names would print spoilers on every run.

The full data isn't replayed in tests: "we don't need to run tests on the entire
timeline. we just need to make sure the behaviors work as intended."

A few integration tests run through the whole page, and "might not need the full
set of data". The smoke test "could be the same as integration tests, just with
full data", run before a deploy. For the same tests to pass on both, the small
set is a cut of the real data, and the page is handed its data instead of
reaching for it.

## Tests that read a small set of the data

Tests that load all of the game's data get slower as the data grows, and every
browser and test file that loads it pays again. So tests read a small set, cut
from the real data by a script, never a second copy kept by hand: "It adds up
over time". He wanted it here partly because "It also sets an example for our
future repos".

Three pieces do it, added here in bf7950b2.

### The cut

One script holds the rule for what stays, the only part specific to the game:
here, the days before June and each day a bond reaches its last rank. A second
file loads and writes the data, for any game.

### The swap

The page's code imports `@data/...` either way. Under test that alias points at
the small set, so nothing in the page knows about it.

### The full data, still checked

The test that every name in the data points at something real imports the full
files directly. On the small set, it would miss a mistake in anything cut.

### What it saves

The integration tests open a page built from the small set, and took 8.0
seconds in place of 9.6. The smoke test runs the same tests on the page that
ships, before a deploy.

Most of the gain is in the tests that load the whole page. Measured before
building it, the unit and story tests gained almost nothing, so measure first:
the smaller the data, the less this is worth.

## Layout tests, one per device

A layout test opens a page in a real browser and asserts what the eye would
check: a name isn't cut off, two cells don't overlap, a row stays on one line.
It runs on the devices the page is used on, and no others. Here that is a
phone, a tablet and the computer. Six more widths in between were tested for a
while, and nobody had asked for them: taking them out cut the story tests from
24 seconds to 13.

They took three tries. First each check was a class, listed in an array and
run by a loop elsewhere, so a reader couldn't see what a test did. He asked
"Why aren't there expectations that are more intentionally invoked?" What he
settled on, in 68d11777, has two parts:

### A `TestCase`, in `unittest`'s shape

`src/components/stories/test-case.js` finds a class's `test_` methods and runs
each as a named step. A device that lays out differently is a child class. A
story picks its class and its device.

### Matchers that say what's meant

`src/components/stories/layout-matchers.js` holds one function per
expectation, so a test reads `expect(cost).not.toBeWrapped()`. Before writing
one, see if an existing matcher does it with other objects passed in.

## Noticing the drift

A test that prints instead of asserting. A second runner added because the
first can't reach something. A test that has to build the whole page to check
one rule, which is a design problem more than a test problem (see
`write-testable-code.md`). Data that is only checked when the page happens to
show it. A layout test at a width no device of the player's has.

## Where it stops

A real-browser smoke test alongside the unit tests is expected, as are the
few checks only a browser can make: real storage, layout, a browser's own
bugs. The aim is one obvious way to run the suite and one clear result, with
most of the weight on tests that need no browser.

[1]: https://github.com/jguluarte/p3r-companion/blob/c845830a0285a29eb9a16f6b16ab9622090c26ff/tests/probes/t.js
[2]: https://github.com/jguluarte/p3r-companion/blob/c845830a0285a29eb9a16f6b16ab9622090c26ff/tests/probes/t17.js
[3]: https://github.com/jguluarte/p3r-companion/blob/c845830a0285a29eb9a16f6b16ab9622090c26ff/tests/run.js
[4]: https://github.com/jguluarte/p3r-companion/blob/c845830a0285a29eb9a16f6b16ab9622090c26ff/tests/probes/save.js
