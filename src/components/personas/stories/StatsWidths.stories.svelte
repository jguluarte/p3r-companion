<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { STAT } from "@constants";
    import { defaultView, defaultViewport } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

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

        async test_bars_have_a_width() {
            for (const { acronym, bar } of this.attributes) {
                await this.subTest(acronym.textContent, async () => {
                    await expect(bar.offsetWidth).toBeGreaterThan(0);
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
