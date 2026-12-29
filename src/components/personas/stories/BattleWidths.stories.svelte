<script module>
    import { expect } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";

    import { domSearch } from "@components/stories/layout-test.js";
    import { findLongest } from "@components/stories/longest-text.js";
    import {
        TestCase,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/test-case.js";

    import {
        loadGame,
        renderPage,
        personaPage,
    } from "./PersonaDetail.stories.svelte";

    const getMoveNames = ({ moveset }) =>
        [moveset.innate, ...moveset.levels.values()].flat();

    const longestMoveNameLength = (persona) =>
        Math.max(...getMoveNames(persona).map(({ length }) => length));

    const personas = Persona.everyFromYAML(personasYaml);
    const longestMoveName = findLongest(personas, {
        by: longestMoveNameLength,
    });

    class BattlePanelTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const { textContent } = domSearch(this.canvasElement, "name");

            this.persona = page.data.personas.get(textContent);
            this.panel = domSearch(this.canvasElement, "battle");
            this.headings = domSearch(this.panel, "columns");
            this.affinities = domSearch(this.panel, "elemental-affinities");
            this.moveset = domSearch(this.panel, "moveset");

            const elements = [...this.affinities.querySelectorAll("element")];
            const moves = [...this.moveset.querySelectorAll("move")];

            this.elements = elements.map(
                (element) => new ElementEntry(element),
            );
            this.moves = moves.map((element) => new MoveEntry(element));
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_panel_fits_its_contents() {
            await expect(this.panel).not.toOverflow();
        }

        async test_every_element_has_an_affinity() {
            const names = this.elements.map(({ name }) => name.textContent);

            await expect(names).toEqual(Object.values(RESISTIBLE_ELEMENT));
        }

        async test_every_move_is_listed() {
            const names = this.moves.map(({ name }) => name.textContent);

            await expect(names).toEqual(getMoveNames(this.persona));
        }

        async test_moves_are_below_the_affinities() {
            await expect(this.moveset).toBeBelow(this.affinities);
        }

        async test_affinities_fit_in_their_elements() {
            for (const entry of this.elements) {
                const { element, name, affinity } = entry;

                await this.subTest(name.textContent, async () => {
                    await expect(element).not.toOverflow();
                    await expectTextToFit(name, entry);
                    await expectTextToFit(affinity, entry);
                });
            }
        }

        async test_affinities_are_below_their_elements_names() {
            for (const { name, affinity } of this.elements) {
                await this.subTest(name.textContent, async () => {
                    await expect(affinity).toBeBelow(name);
                });
            }
        }

        async test_elements_have_their_own_space() {
            const elements = this.elements.map(({ element }) => element);

            await expectDiscreteBoundaries(...elements);
        }

        async test_moves_are_listed_one_below_the_other() {
            for (const { element, name } of this.moves) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).toBeBelow(
                        element.previousElementSibling,
                    );
                });
            }
        }

        async test_text_fits_in_its_move() {
            for (const move of this.moves) {
                const { level, name, cost, description } = move;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(level, move);
                    await expectTextToFit(name, move);
                    await expectTextToFit(cost, move);
                    await expectTextToFit(description, move);
                });
            }
        }

        async test_costs_fit_on_one_line() {
            for (const { name, cost } of this.moves) {
                await this.subTest(name.textContent, async () => {
                    await expect(cost).toFitOnOneLine();
                });
            }
        }

        async test_text_has_its_own_space() {
            for (const { level, name, cost, description } of this.moves) {
                await this.subTest(name.textContent, async () => {
                    await expectDiscreteBoundaries(
                        level,
                        name,
                        cost,
                        description,
                    );
                });
            }
        }

        async test_level_and_cost_are_beside_the_name() {
            for (const { level, name, cost } of this.moves) {
                await this.subTest(name.textContent, async () => {
                    await expect(level).toBeBeside(name);
                    await expect(cost).toBeBeside(name);
                });
            }
        }

        async test_level_name_and_cost_are_under_their_headings() {
            const levelHeading = domSearch(this.headings, "level");
            const nameHeading = domSearch(this.headings, "name");
            const costHeading = domSearch(this.headings, "cost");

            for (const { level, name, cost } of this.moves) {
                await this.subTest(name.textContent, async () => {
                    await expect(level).toAlignRightWith(levelHeading);
                    await expect(name).toLineUpWith(nameHeading);
                    await expect(cost).toAlignRightWith(costHeading);
                });
            }
        }
    }

    class iPhoneTestCase extends BattlePanelTestCase {
        async test_first_five_elements_are_side_by_side() {
            const [first, ...others] = this.elements.slice(0, 5);

            for (const { element, name } of others) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).toBeBeside(first.element);
                });
            }
        }

        async test_last_four_elements_are_side_by_side_below_the_first_five() {
            const [first] = this.elements;
            const [sixth, ...others] = this.elements.slice(5);

            await expect(sixth.element).toBeBelow(first.element);

            for (const { element, name } of others) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).toBeBeside(sixth.element);
                });
            }
        }

        async test_descriptions_are_below_the_names() {
            for (const { name, description } of this.moves) {
                await this.subTest(name.textContent, async () => {
                    await expect(description).toBeBelow(name);
                    await expect(description).toLineUpWith(name);
                });
            }
        }
    }

    class WiderThanPhoneTestCase extends BattlePanelTestCase {
        async test_elements_are_side_by_side() {
            const [first, ...others] = this.elements;

            for (const { element, name } of others) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).toBeBeside(first.element);
                });
            }
        }

        async test_descriptions_are_under_their_heading() {
            const heading = domSearch(this.headings, "description");

            for (const { name, cost, description } of this.moves) {
                await this.subTest(name.textContent, async () => {
                    await expect(description).toBeBeside(cost);
                    await expect(description).toLineUpWith(heading);
                });
            }
        }
    }

    class ElementEntry {
        constructor(element) {
            this.element = element;
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get affinity() {
            return domSearch(this.element, "affinity");
        }
    }

    class MoveEntry {
        constructor(element) {
            this.element = element;
        }

        get level() {
            return domSearch(this.element, "innate, level");
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get cost() {
            return domSearch(this.element, "cost");
        }

        get description() {
            return domSearch(this.element, "description");
        }
    }

    const { Story } = defineMeta({
        title: "personas/detail/battle/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        args: { name: "Jack Frost" },
        parameters: {
            viewport: { options: INITIAL_VIEWPORTS },
            sveltekit_experimental: { state: { page: personaPage } },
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
    name="iPhone, the longest move name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestMoveName.name }}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPad, the longest move name"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestMoveName.name }}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="computer, the longest move name"
    tags={["!dev", "computer"]}
    args={{ name: longestMoveName.name }}
    play={storyTest(WiderThanPhoneTestCase)}
/>
