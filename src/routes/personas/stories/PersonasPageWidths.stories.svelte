<script module>
    import { expect } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";

    import "@components/stories/layout-matchers.js";
    import { prepareGame } from "@components/stories/game.js";
    import { domSearch } from "@components/stories/layout-test.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";

    import {
        loadGame,
        renderPage,
        personasPage,
    } from "./PersonasPage.stories.svelte";

    const isDLC = (persona) => persona.isDLC;
    const arcanaLength = ({ arcana }) => arcana.length;

    const personas = Persona.everyFromYAML(personasYaml);

    const everyPersonaShown = { save: { show_all_personas: true } };
    const everyDLCPersonaShown = { save: { show_dlc_personas: true } };
    const longestPersonas = [
        findLongest(personas, { by: nameLength }),
        findLongest(personas, { by: wordLength }),
        findLongest(personas, { by: arcanaLength }),
    ];
    const longestDLCPersonas = [
        findLongest(personas.filter(isDLC), { by: nameLength }),
    ];

    class TestCase {
        static get tests() {
            const { tests: inherited = [] } = Object.getPrototypeOf(this);
            const methods = Object.getOwnPropertyNames(this.prototype);
            const own = methods.filter((name) => name.startsWith("test_"));

            return new Set([...inherited, ...own]);
        }

        constructor({ canvasElement, step }) {
            this.canvasElement = canvasElement;
            this.step = step;
        }

        async run() {
            await this.setupClass();

            for (const name of this.constructor.tests) {
                await this.setup();
                await this.step(name, () => this[name]());
                await this.teardown();
            }

            await this.teardownClass();
        }

        async subTest(name, test) {
            await this.step(name, test);
        }

        async setupClass() {}
        async setup() {}
        async teardown() {}
        async teardownClass() {}
    }

    class PersonaListTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.list = domSearch(this.canvasElement, "persona-list");

            const elements = [...this.list.querySelectorAll("persona")];
            this.personas = elements.map(
                (element) => new PersonaEntry(element),
            );
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_persona_has_an_entry() {
            const { game } = page.data;

            await expect(this.personas).toHaveLength(game.personas.length);
        }

        async test_entries_fit_in_the_list() {
            for (const persona of this.personas) {
                await this.subTest(persona.name.textContent, async () => {
                    await expect(persona.element).toFitInside(this.list);
                });
            }
        }

        async test_names_fit_in_their_entries() {
            for (const persona of this.personas) {
                await this.subTest(persona.name.textContent, async () => {
                    await expectTextToFit(persona.name, persona);
                });
            }
        }

        async test_cards_have_their_own_space() {
            for (const { name, card, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expectDiscreteBoundaries(card, name);
                    await expectDiscreteBoundaries(card, affinities);
                });
            }
        }
    }

    class iPhoneTestCase extends PersonaListTestCase {
        async test_names_fit_on_one_line() {
            for (const { name } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(name).toFitOnOneLine();
                });
            }
        }
    }

    class WiderThanPhoneTestCase extends PersonaListTestCase {
        async test_arcana_fits_on_one_line() {
            for (const persona of this.personas) {
                await this.subTest(persona.name.textContent, async () => {
                    await expectTextToFit(persona.arcana, persona);
                    await expect(persona.arcana).toFitOnOneLine();
                });
            }
        }

        async test_arcana_and_affinities_are_beside_the_name() {
            for (const { name, card, arcana, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(arcana).toBeBeside(name);
                    await expect(affinities).toBeBeside(name);
                    await expectDiscreteBoundaries(card, arcana);
                    await expectDiscreteBoundaries(name, arcana, affinities);
                });
            }
        }

        async test_arcana_is_under_its_heading() {
            const heading = domSearch(this.list, "columns arcana");

            for (const { name, arcana } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(arcana).toLineUpWith(heading);
                });
            }
        }

        async test_affinities_are_under_their_headings() {
            const headings = domSearch(this.list, "columns");

            for (const { name, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expectAffinityAlignment(affinities, headings);
                });
            }
        }

        async test_affinities_can_be_hovered() {
            for (const { name, affinities } of this.personas) {
                await this.subTest(name.textContent, async () => {
                    await expect(affinities.lastElementChild).toBeHoverable();
                });
            }
        }
    }

    class iPhoneDLCTestCase extends iPhoneTestCase {
        async test_tag_is_beside_the_name() {
            for (const persona of this.personas) {
                const { name, tag } = persona;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(tag, persona);
                    await expect(tag).toBeBeside(name);
                    await expectDiscreteBoundaries(name, tag);
                });
            }
        }
    }

    class WiderThanPhoneDLCTestCase extends WiderThanPhoneTestCase {
        async test_tag_is_beside_the_name() {
            for (const persona of this.personas) {
                const { name, arcana, tag, affinities } = persona;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(tag, persona);
                    await expect(tag).toBeBeside(name);
                    await expectDiscreteBoundaries(
                        name,
                        arcana,
                        tag,
                        affinities,
                    );
                });
            }
        }
    }

    class PersonaEntry {
        constructor(element) {
            this.element = element;
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get card() {
            return domSearch(this.element, "compendium-card");
        }

        get affinities() {
            return domSearch(this.element, "elemental-affinities");
        }

        get arcana() {
            return domSearch(this.element, "arcana");
        }

        get tag() {
            return domSearch(this.element, "tag.dlc");
        }
    }

    async function expectTextToFit(text, persona) {
        await expect(text).toFitInside(persona.element);
        await expect(text).toBeFullyVisible();
        await expect(text).not.toOverflow();
        await expect(text).not.toWrapWords();
    }

    async function expectDiscreteBoundaries(...cells) {
        for (const [index, cell] of cells.entries()) {
            for (const nextCell of cells.slice(index + 1)) {
                await expect(cell).not.toOverlap(nextCell);
            }
        }
    }

    async function expectAffinityAlignment(affinities, headings) {
        for (const element of Object.values(RESISTIBLE_ELEMENT)) {
            const selector = `[data-element="${element}"]`;
            const affinity = domSearch(affinities, selector);
            const heading = domSearch(headings, selector);

            await expect(affinity).toLineUpWith(heading);
        }
    }

    const storyTest = (testCase) => (story) => new testCase(story).run();
    const viewportFor = (value) => ({ viewport: { value } });

    const { Story } = defineMeta({
        title: "personas/listView/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        parameters: {
            viewport: { options: INITIAL_VIEWPORTS },
            sveltekit_experimental: { state: { page: personasPage } },
        },
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="iPhone, the longest names"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPad, the longest names"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="computer, the longest names"
    tags={["!dev", "computer"]}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ personas: longestPersonas })}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="iPhone, the longest DLC name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={storyTest(iPhoneDLCTestCase)}
/>

<Story
    name="iPad, the longest DLC name"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={storyTest(WiderThanPhoneDLCTestCase)}
/>

<Story
    name="computer, the longest DLC name"
    tags={["!dev", "computer"]}
    parameters={everyDLCPersonaShown}
    beforeEach={prepareGame({ personas: longestDLCPersonas })}
    play={storyTest(WiderThanPhoneDLCTestCase)}
/>
