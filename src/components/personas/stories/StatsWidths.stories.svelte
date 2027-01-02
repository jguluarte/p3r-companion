<script module>
    import { expect, userEvent } from "storybook/test";
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { MAX_STAT, STAT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { defaultView, defaultViewport } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import { findLongest, nameLength } from "@components/stories/longest-text.js";
    import {
        TestCase,
        domSearch,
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

    const arsene = { name: fixture.arsene.name };

    const personas = Persona.everyFromYAML(personasYaml);
    const longestName = findLongest(personas, { by: nameLength });
    const longestNameRegistered = { save: { persona: [longestName.name] } };

    class StatsTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.stats = domSearch(this.canvasElement, "stats");

            const elements = [...this.stats.querySelectorAll("attribute")];
            this.attributes = elements.map((element) => new Attribute(element));
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_stat_has_an_attribute() {
            const everyStat = Object.values(STAT);

            await expect(this.attributes).toHaveLength(everyStat.length);
        }

        async test_attributes_fit_in_the_stats() {
            for (const { element, acronym } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(element).containedInside(this.stats);
                });
            }
        }

        async test_attributes_have_their_own_space() {
            const elements = this.attributes.map(({ element }) => element);

            await expectDiscreteBoundaries(...elements);
        }

        async test_acronyms_and_values_fit_in_their_attributes() {
            for (const attribute of this.attributes) {
                const { acronym, value } = attribute;

                await this.subTest(acronym.textContent, async () => {
                    await expectTextToFit(acronym, attribute);
                    await expectTextToFit(value, attribute);
                });
            }
        }

        async test_bars_fit_in_their_attributes() {
            for (const { element, acronym, bar } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(bar).containedInside(element);
                });
            }
        }

        async test_acronym_bar_and_value_have_their_own_space() {
            for (const { acronym, bar, value } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expectDiscreteBoundaries(acronym, bar, value);
                });
            }
        }

        async test_values_are_beside_their_acronyms() {
            for (const { acronym, value } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(value).toBeAdjacentTo(acronym);
                });
            }
        }

        async test_values_are_at_the_right_edge() {
            for (const { element, acronym, value } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(value).rightAlignedWith(element);
                });
            }
        }
    }

    class NarrowerThanComputerTestCase extends StatsTestCase {
        async test_attributes_are_side_by_side() {
            const [firstAttribute] = this.attributes;

            for (const { element, acronym } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(element).toBeAdjacentTo(firstAttribute.element);
                });
            }
        }

        async test_bars_are_below_their_acronyms() {
            for (const { acronym, bar } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(bar).toBeBelow(acronym);
                });
            }
        }

        async test_bars_are_as_wide_as_their_attributes() {
            for (const { element, acronym, bar } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(bar).alignedWith(element);
                });
            }
        }
    }

    class ComputerTestCase extends StatsTestCase {
        async test_each_attribute_is_below_the_previous_one() {
            for (const { element, acronym } of this.attributes) {
                const previous = element.previousElementSibling;

                await this.subTest(acronym.textContent, async () => {
                    await expect(element).toBeBelow(previous);
                });
            }
        }

        async test_bars_are_beside_their_acronyms() {
            for (const { acronym, bar } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(bar).toBeAdjacentTo(acronym);
                });
            }
        }

        async test_bars_line_up() {
            const [firstAttribute] = this.attributes;

            for (const { acronym, bar } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(bar).alignedWith(firstAttribute.bar);
                });
            }
        }
    }

    class Attribute {
        constructor(element) {
            this.element = element;
        }

        get acronym() {
            return domSearch(this.element, "acronym");
        }

        get bar() {
            return domSearch(this.element, "bar");
        }

        get value() {
            return domSearch(this.element, "value");
        }
    }

    class EditingTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            const stats = domSearch(this.canvasElement, "stats");
            const elements = [...stats.querySelectorAll("attribute")];

            this.attributes = elements.map(
                (element) => new EditableAttribute(element),
            );

            this.beforeEditing = {
                acronyms: this.attributes.map(({ acronym }) =>
                    acronym.getBoundingClientRect(),
                ),
                bars: this.attributes.map(({ bar }) =>
                    bar.getBoundingClientRect(),
                ),
            };

            await userEvent.click(domSearch(this.canvasElement, ".edit"));

            for (const { number } of this.attributes) {
                await userEvent.type(number, `${MAX_STAT}{Enter}`);
            }

            this.unregister = domSearch(this.canvasElement, ".unregister");
        }

        get frame() {
            return domSearch(this.canvasElement, "battle");
        }

        async test_acronyms_stay_in_place() {
            const { acronyms } = this.beforeEditing;
            const precision = 0;

            for (const [i, { acronym }] of this.attributes.entries()) {
                const { left, top } = acronym.getBoundingClientRect();
                const before = acronyms[i];

                await this.subTest(acronym.textContent, async () => {
                    await expect(left).toBeCloseTo(before.left, precision);
                    await expect(top).toBeCloseTo(before.top, precision);
                });
            }
        }

        async test_acronyms_and_numbers_fit_in_their_boxes() {
            for (const { acronym, number } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(acronym).not.toOverflow();
                    await expect(number).not.toOverflow();
                });
            }
        }

        async test_steppers_fit_in_the_frame_and_can_be_pressed() {
            for (const { acronym, controls } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    for (const control of controls) {
                        await expect(control).containedInside(this.frame);
                        await expect(control).toBeFullyVisible();
                        await expect(control).toBeHoverable();
                    }
                });
            }
        }

        async test_steppers_have_their_own_space() {
            const parts = this.attributes.flatMap(
                ({ acronym, bar, controls }) => [acronym, bar, ...controls],
            );

            await expectDiscreteBoundaries(this.unregister, ...parts);
        }

        async test_steppers_are_at_the_right_edge() {
            for (const { element, acronym, raiseButton } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(raiseButton).rightAlignedWith(element);
                });
            }
        }
    }

    class NarrowerThanComputerEditingTestCase extends EditingTestCase {
        async test_bars_stay_in_place() {
            const { bars } = this.beforeEditing;

            for (const [i, { acronym, bar }] of this.attributes.entries()) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(bar).fullyAlignedWith(bars[i]);
                });
            }
        }

        async test_last_raise_button_can_be_pressed_up_to_unregister() {
            const { raiseButton } = this.attributes.at(-1);
            const { left, right } = raiseButton.getBoundingClientRect();
            const { bottom } = this.unregister.getBoundingClientRect();

            const x = (left + right) / 2;
            const pressed = document.elementFromPoint(x, bottom + 2);

            await expect(pressed).toBe(raiseButton);
        }
    }

    class iPhoneEditingTestCase extends NarrowerThanComputerEditingTestCase {
        async test_chevrons_are_above_and_below_the_number() {
            for (const attribute of this.attributes) {
                const { acronym, lowerButton, number, raiseButton } = attribute;

                await this.subTest(acronym.textContent, async () => {
                    await expect(number).toBeBelow(raiseButton);
                    await expect(lowerButton).toBeBelow(number);
                    await expect(raiseButton).alignedWith(number);
                    await expect(lowerButton).alignedWith(number);
                });
            }
        }
    }

    class iPadEditingTestCase extends NarrowerThanComputerEditingTestCase {
        async test_chevrons_are_beside_the_number() {
            for (const attribute of this.attributes) {
                const { acronym, lowerButton, number, raiseButton } = attribute;

                await this.subTest(acronym.textContent, async () => {
                    await expect(number).toBeDirectlyRightOf(lowerButton);
                    await expect(raiseButton).toBeDirectlyRightOf(number);
                });
            }
        }
    }

    class ComputerEditingTestCase extends EditingTestCase {
        get frame() {
            return domSearch(this.canvasElement, "identity");
        }

        async test_chevrons_are_beside_the_number() {
            for (const attribute of this.attributes) {
                const { acronym, lowerButton, number, raiseButton } = attribute;

                await this.subTest(acronym.textContent, async () => {
                    await expect(number).toBeDirectlyRightOf(lowerButton);
                    await expect(raiseButton).toBeDirectlyRightOf(number);
                });
            }
        }

        async test_chevrons_can_be_pressed_all_the_way_between_rows() {
            for (const attribute of this.attributes) {
                const { acronym, lowerButton, raiseButton } = attribute;

                await this.subTest(acronym.textContent, async () => {
                    await expectPressableAboveAndBelow(lowerButton);
                    await expectPressableAboveAndBelow(raiseButton);
                });
            }
        }
    }

    async function expectPressableAboveAndBelow(button) {
        const { left, right, top, bottom } = button.getBoundingClientRect();

        const x = (left + right) / 2;

        await expect(document.elementFromPoint(x, top - 1)).toBe(button);
        await expect(document.elementFromPoint(x, bottom + 1)).toBe(button);
    }

    class EditableAttribute extends Attribute {
        get lowerButton() {
            return domSearch(this.element, "button:first-child");
        }

        get number() {
            return domSearch(this.element, "input");
        }

        get raiseButton() {
            return domSearch(this.element, "button:last-child");
        }

        get controls() {
            return [this.lowerButton, this.number, this.raiseButton];
        }
    }

    const { Story } = defineMeta({
        title: "personas/detail/stats/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        args: { name: fixture.jackFrost.name },
        decorators: [defaultViewport],
        ...defaultView({ page: personaPage }),
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(NarrowerThanComputerTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(NarrowerThanComputerTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(ComputerTestCase)}
/>

<Story
    name="iPhone, two-digit stats"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={arsene}
    play={storyTest(NarrowerThanComputerTestCase)}
/>

<Story
    name="iPad, two-digit stats"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={arsene}
    play={storyTest(NarrowerThanComputerTestCase)}
/>

<Story
    name="computer, two-digit stats"
    tags={["!dev", "computer"]}
    args={arsene}
    play={storyTest(ComputerTestCase)}
/>

<Story
    name="iPhone, editing the longest name with every stat at 99"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={{ name: longestName.name }}
    parameters={longestNameRegistered}
    play={storyTest(iPhoneEditingTestCase)}
/>

<Story
    name="iPad, editing the longest name with every stat at 99"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={{ name: longestName.name }}
    parameters={longestNameRegistered}
    play={storyTest(iPadEditingTestCase)}
/>

<Story
    name="computer, editing the longest name with every stat at 99"
    tags={["!dev", "computer"]}
    args={{ name: longestName.name }}
    parameters={longestNameRegistered}
    play={storyTest(ComputerEditingTestCase)}
/>
