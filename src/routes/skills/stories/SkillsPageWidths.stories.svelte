<script module>
    import { expect } from "storybook/test";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { prepareGame } from "@components/stories/game.js";
    import { domSearch } from "@components/stories/layout-test.js";
    import {
        TestCase,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/test-case.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";

    import {
        skills,
        loadGame,
        renderPage,
        skillsPage,
    } from "./SkillsPage.stories.svelte";

    const typeLength = ({ type }) => type.length;
    const costLength = ({ cost }) => cost?.text.length ?? 0;
    const descriptionLength = ({ description = "" }) => description.length;

    const everyPersonaShown = { save: { show_all_personas: true } };
    const longestSkills = [
        findLongest(skills, { by: nameLength }),
        findLongest(skills, { by: wordLength }),
        findLongest(skills, { by: typeLength }),
        findLongest(skills, { by: costLength }),
        findLongest(skills, { by: descriptionLength }),
    ];

    class SkillListTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.list = domSearch(this.canvasElement, "skill-list");

            const elements = [...this.list.querySelectorAll("skill")];
            this.skills = elements.map((element) => new SkillEntry(element));
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_skill_has_an_entry() {
            const { game } = page.data;

            await expect(this.skills).toHaveLength(game.skills.length);
        }

        async test_entries_fit_in_the_list() {
            for (const { element, name } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).toFitInside(this.list);
                });
            }
        }

        async test_text_fits_in_its_entry() {
            for (const skill of this.skills) {
                const { name, type, cost, description } = skill;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(name, skill);
                    await expectTextToFit(type, skill);
                    await expectTextToFit(cost, skill);
                    await expectTextToFit(description, skill);
                });
            }
        }

        async test_types_fit_on_one_line() {
            for (const { name, type } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(type).toFitOnOneLine();
                });
            }
        }

        async test_type_and_cost_are_beside_the_name() {
            for (const { name, type, cost } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(type).toBeBeside(name);
                    await expect(cost).toBeBeside(name);
                    await expectDiscreteBoundaries(name, type, cost);
                });
            }
        }

        async test_type_is_under_its_heading() {
            const heading = domSearch(this.list, "columns type");

            for (const { name, type } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(type).toLineUpWith(heading);
                });
            }
        }

        async test_cost_is_under_its_heading() {
            const heading = domSearch(this.list, "columns cost");

            for (const { name, cost } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(cost).toAlignRightWith(heading);
                });
            }
        }
    }

    class iPhoneTestCase extends SkillListTestCase {
        async test_description_is_below_the_name_type_and_cost() {
            for (const { name, type, cost, description } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(description).toBeBelow(name);
                    await expect(description).toBeBelow(type);
                    await expect(description).toBeBelow(cost);
                });
            }
        }

        async test_description_is_as_wide_as_the_skill() {
            for (const { element, name, description } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(description).toLineUpWith(element);
                });
            }
        }

        async test_description_heading_is_hidden() {
            const heading = domSearch(this.list, "columns description");

            await expect(heading).not.toBeVisible();
        }
    }

    class WiderThanPhoneTestCase extends SkillListTestCase {
        async test_description_is_beside_the_name() {
            for (const { name, type, cost, description } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(description).toBeBeside(name);
                    await expectDiscreteBoundaries(
                        name,
                        type,
                        cost,
                        description,
                    );
                });
            }
        }

        async test_description_is_under_its_heading() {
            const heading = domSearch(this.list, "columns description");

            for (const { name, description } of this.skills) {
                await this.subTest(name.textContent, async () => {
                    await expect(description).toLineUpWith(heading);
                });
            }
        }
    }

    class SkillEntry {
        constructor(element) {
            this.element = element;
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get type() {
            return domSearch(this.element, "type");
        }

        get cost() {
            return domSearch(this.element, "cost");
        }

        get description() {
            return domSearch(this.element, "description");
        }
    }

    const { Story } = defineMeta({
        title: "skills/widths",
        tags: ["!test"],
        render: renderPage,
        beforeEach: loadGame,
        parameters: {
            viewport: { options: INITIAL_VIEWPORTS },
            sveltekit_experimental: { state: { page: skillsPage } },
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
    beforeEach={prepareGame({ skills: longestSkills })}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPad, the longest names"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ skills: longestSkills })}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="computer, the longest names"
    tags={["!dev", "computer"]}
    parameters={everyPersonaShown}
    beforeEach={prepareGame({ skills: longestSkills })}
    play={storyTest(WiderThanPhoneTestCase)}
/>
