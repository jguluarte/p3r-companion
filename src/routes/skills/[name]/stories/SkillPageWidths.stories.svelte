<script module>
    import jsyaml from "js-yaml";
    import { expect } from "storybook/test";
    import skillsYaml from "@data/skills.yaml?raw";
    import personasYaml from "@data/personas.yaml?raw";
    import { INITIAL_VIEWPORTS } from "storybook/viewport";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { Skill } from "@js/skill/skill.js";
    import { Persona } from "@js/persona/persona.js";
    import { raw } from "@js/persona/test/fixtures.js";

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
        loadGame,
        skillPage,
        detailPage,
        renderPage,
    } from "./SkillPage.stories.svelte";

    const textLength = (text) => text.length;
    const arcanaLength = ({ arcana }) => arcana.length;

    const skills = jsyaml.load(skillsYaml);
    const personas = Persona.everyFromYAML(personasYaml);

    const longestName = findLongest(Object.keys(skills), { by: textLength });
    const longestSkill = Skill.fromYAML(longestName, skills.Agi);

    const createLearner = ({ name, arcana }) => {
        const moveset = { innate: longestSkill.name };

        return Persona.fromYAML({ ...raw.pixie, name, arcana, moveset });
    };

    const hiddenLearner = createLearner(raw.pixie);
    const longestLearners = [
        createLearner(findLongest(personas, { by: nameLength })),
        createLearner(findLongest(personas, { by: wordLength })),
        createLearner(findLongest(personas, { by: arcanaLength })),
    ];
    const everyLearner = new Map(
        [...longestLearners, hiddenLearner].map((p) => [p.name, p]),
    );

    class SkillPageTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.skill = new SkillSummary(
                domSearch(this.canvasElement, "skill"),
            );
            this.list = domSearch(this.canvasElement, "learners");
            this.hiddenLearners = new HiddenLearners(
                domSearch(this.list, "hidden"),
            );

            const elements = [...this.list.querySelectorAll("persona")];
            this.learners = elements.map((element) => new Learner(element));
        }

        async test_page_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_text_about_the_skill_fits() {
            const { name, type, cost, description } = this.skill;

            await expectTextToFit(name, this.skill);
            await expectTextToFit(type, this.skill);
            await expectTextToFit(cost, this.skill);
            await expectTextToFit(description, this.skill);
        }

        async test_type_is_below_the_name() {
            const { name, type } = this.skill;

            await expect(type).toBeBelow(name);
        }

        async test_cost_is_beside_the_type() {
            const { type, cost } = this.skill;

            await expect(cost).toFitOnOneLine();
            await expect(cost).toBeBeside(type);
            await expectDiscreteBoundaries(type, cost);
        }

        async test_description_is_below_the_type_and_cost() {
            const { type, cost, description } = this.skill;

            await expect(description).toBeBelow(type);
            await expect(description).toBeBelow(cost);
        }

        async test_every_learner_in_the_game_is_listed() {
            const skill = this.skill.name.textContent;
            const isLearner = (persona) => persona.levelFor(skill);
            const learners = page.data.game.personas.filter(isLearner);

            await expect(this.learners).toHaveLength(learners.length);
        }

        async test_learners_fit_in_the_list() {
            for (const { element, name } of this.learners) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).toFitInside(this.list);
                });
            }
        }

        async test_learners_fit_on_one_line() {
            for (const { element, name } of this.learners) {
                await this.subTest(name.textContent, async () => {
                    await expect(element).toFitOnOneLine();
                });
            }
        }

        async test_levels_and_names_fit() {
            for (const learner of this.learners) {
                const { level, name } = learner;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(level, learner);
                    await expectTextToFit(name, learner);
                });
            }
        }

        async test_cards_are_between_the_level_and_the_name() {
            for (const { level, card, name } of this.learners) {
                await this.subTest(name.textContent, async () => {
                    await expect(card).toBeBeside(level);
                    await expect(card).toBeBeside(name);
                    await expectDiscreteBoundaries(level, card, name);
                });
            }
        }

        async test_names_line_up() {
            const [firstLearner] = this.learners;

            for (const { name } of this.learners) {
                await this.subTest(name.textContent, async () => {
                    await expect(name).toLineUpWith(firstLearner.name);
                });
            }
        }

        async test_hidden_learners_button_fits_on_one_line() {
            const { button } = this.hiddenLearners;

            await expectTextToFit(button, this.hiddenLearners);
            await expect(button).toFitOnOneLine();
        }
    }

    class iPhoneTestCase extends SkillPageTestCase {
        async test_names_run_to_the_right_edge() {
            for (const { element, name } of this.learners) {
                await this.subTest(name.textContent, async () => {
                    await expect(name).toAlignRightWith(element);
                });
            }
        }
    }

    class WiderThanPhoneTestCase extends SkillPageTestCase {
        async test_arcana_is_beside_the_name() {
            for (const learner of this.learners) {
                const { name, arcana } = learner;

                await this.subTest(name.textContent, async () => {
                    await expectTextToFit(arcana, learner);
                    await expect(arcana).toBeBeside(name);
                    await expectDiscreteBoundaries(name, arcana);
                });
            }
        }
    }

    class SkillSummary {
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

    class Learner {
        constructor(element) {
            this.element = element;
        }

        get level() {
            return domSearch(this.element, "level");
        }

        get card() {
            return domSearch(this.element, "compendium-card");
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get arcana() {
            return domSearch(this.element, "arcana");
        }
    }

    class HiddenLearners {
        constructor(element) {
            this.element = element;
        }

        get button() {
            return domSearch(this.element, "button");
        }
    }

    const { Story } = defineMeta({
        title: "skills/detail/widths",
        tags: ["!test"],
        args: { name: "Agi" },
        render: renderPage,
        beforeEach: loadGame,
        parameters: {
            viewport: { options: INITIAL_VIEWPORTS },
            sveltekit_experimental: { state: { page: skillPage } },
        },
    });
</script>

{#snippet longestNamesPage()}
    {@render detailPage(longestSkill, everyLearner)}
{/snippet}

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
    template={longestNamesPage}
    beforeEach={prepareGame({ personas: longestLearners })}
    play={storyTest(iPhoneTestCase)}
/>

<Story
    name="iPad, the longest names"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    template={longestNamesPage}
    beforeEach={prepareGame({ personas: longestLearners })}
    play={storyTest(WiderThanPhoneTestCase)}
/>

<Story
    name="computer, the longest names"
    tags={["!dev", "computer"]}
    template={longestNamesPage}
    beforeEach={prepareGame({ personas: longestLearners })}
    play={storyTest(WiderThanPhoneTestCase)}
/>
