<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { expect, userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { Persona } from "@js/persona/persona.js";
    import { NormalFusion } from "@js/fusion/fusion.js";
    import { defaultView, defaultViewport } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import { prepareGame } from "@components/stories/game.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";
    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
        expectTextToFit,
        expectDiscreteBoundaries,
    } from "@components/stories/test-case.js";

    import Fusions from "../fusions/Fusions.svelte";
    import {
        blackFrost,
        arcanaChart,
        renderFusions,
        prepareRecipes,
    } from "./Fusions.stories.svelte";

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const personas = everyPersona.filter((persona) => !persona.isDLC);
    const findPersona = (name) => personas.find((p) => p.name === name);

    const longestName = findLongest(personas, { by: nameLength });
    const uses = new NormalFusion(arcanaChart).recipesUsing(
        longestName,
        personas,
    );
    const longestPair = findLongest(uses, {
        by: ({ partner }) => wordLength(partner),
    });
    const prepareLongestPair = prepareGame({
        personas: [longestName, longestPair.partner, longestPair.result],
        arcanaChart,
    });

    const listIngredients = ({ recipe }) => recipe.map(findPersona);
    const longestIngredientLength = (special) =>
        Math.max(...listIngredients(special).map(nameLength));

    const specials = personas.filter((persona) => persona.isSpecialFusion);
    const longestSpecial = findLongest(specials, {
        by: longestIngredientLength,
    });
    const prepareLongestSpecial = prepareGame({
        personas: [longestSpecial, ...listIngredients(longestSpecial)],
        arcanaChart,
    });

    const everyPersonaShown = { save: { show_all_personas: true } };
    const everyName = personas.map(({ name }) => name);
    const everyPersonaRegistered = { save: { persona: everyName } };

    function addEveryPersonaToParty({ parameters }) {
        const { party } = parameters.page.data.game;

        personas.forEach((persona) => party.add(persona));
    }

    class RecipeTestCase extends TestCase {
        constructor(story) {
            super(story);

            this.canvas = story.canvas;
            this.persona = story.args.persona;
        }

        async setupClass() {
            await document.fonts.ready;

            this.panel = domSearch(this.canvasElement, "fusions");
            this.tabs = domSearch(this.panel, "tablist");

            const lists = this.panel.querySelectorAll("group");
            [this.fuseMe, this.asComponent] = lists;
        }

        get recipes() {
            return findRecipes(this.fuseMe);
        }

        async test_panel_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_every_recipe_is_listed() {
            const { compendium } = page.data.game;
            const { persona, fuseMe, asComponent } = this;

            const formula = compendium.formulaFor(persona);
            const uses = compendium.recipesUsing(persona);

            await expect(this.recipes.length).toBeGreaterThan(0);
            await expect(findRecipes(fuseMe)).toHaveLength(formula.length);
            await expect(findRecipes(asComponent)).toHaveLength(uses.length);
        }

        async test_recipes_fit_in_the_panel() {
            for (const recipe of this.recipes) {
                await this.subTest(recipe.title, async () => {
                    await expect(recipe.element).containedInside(this.panel);
                });
            }
        }

        async test_personas_fit_in_their_recipe() {
            for (const recipe of this.recipes) {
                await this.subTest(recipe.title, async () => {
                    for (const persona of recipe.personas) {
                        await expect(persona.element).containedInside(
                            recipe.element,
                        );
                    }
                });
            }
        }

        async test_names_and_levels_fit_beside_their_card() {
            for (const recipe of this.recipes) {
                await this.subTest(recipe.title, async () => {
                    for (const persona of recipe.personas) {
                        const { card, name, level } = persona;

                        await expectTextToFit(name, persona);
                        await expectTextToFit(level, persona);
                        await expect(level).not.toBeWrapped();

                        await expect(card).toBeAdjacentTo(name);
                        await expectDiscreteBoundaries(card, name, level);
                    }
                });
            }
        }
    }

    class PairTestCase extends RecipeTestCase {
        async test_personas_are_side_by_side() {
            for (const { title, personas } of this.recipes) {
                const [first, second] = personas;

                await this.subTest(title, async () => {
                    await expect(first.element).toBeAdjacentTo(second.element);
                    await expectDiscreteBoundaries(
                        first.element,
                        second.element,
                    );
                });
            }
        }

        async test_operator_is_centered_between_the_cards() {
            for (const { title, personas, operator } of this.recipes) {
                const [first, second] = personas;

                await this.subTest(title, async () => {
                    await expect(operator).toBeRightOf(first.card);
                    await expect(second.card).toBeRightOf(operator);
                    await expect(operator).toBeAdjacentTo(first.card);
                    await expect(operator).toBeAdjacentTo(second.card);

                    await expect(operator).toBeCenteredBetween(
                        first.card,
                        second.card,
                    );
                });
            }
        }

        async test_operators_line_up_down_the_list() {
            for (const { title, list, operator } of this.recipes) {
                const [firstRecipe] = findRecipes(list);

                await this.subTest(title, async () => {
                    await expect(operator).alignedWith(firstRecipe.operator);
                });
            }
        }

        async test_names_are_outside_the_cards() {
            for (const { title, personas } of this.recipes) {
                const [first, second] = personas;

                await this.subTest(title, async () => {
                    await expect(first.card).toBeRightOf(first.name);
                    await expect(second.name).toBeRightOf(second.card);
                });
            }
        }

        async test_levels_are_above_their_names() {
            for (const { title, personas } of this.recipes) {
                await this.subTest(title, async () => {
                    for (const { name, level } of personas) {
                        await expect(name).toBeBelow(level);
                    }
                });
            }
        }

        async test_personas_are_no_taller_than_their_card() {
            for (const { title, personas } of this.recipes) {
                await this.subTest(title, async () => {
                    for (const { element, card } of personas) {
                        await expect(element).toHaveSameHeightAs(card);
                    }
                });
            }
        }

        async test_names_fit_on_one_line() {
            for (const { title, personas } of this.recipes) {
                await this.subTest(title, async () => {
                    for (const { name } of personas) {
                        await expect(name).not.toBeWrapped();
                    }
                });
            }
        }

        async test_recipes_meet_the_borders_of_their_list() {
            for (const { title, element, list } of this.recipes) {
                await this.subTest(title, async () => {
                    await expect(element).toMeetLeftBorderOf(list);
                    await expect(element).toMeetRightBorderOf(list);
                });
            }
        }

        async test_names_are_clear_of_the_sides_of_their_recipe() {
            for (const { title, element, personas } of this.recipes) {
                await this.subTest(title, async () => {
                    for (const { name } of personas) {
                        await expect(name).toBeClearOfSidesOf(element);
                    }
                });
            }
        }
    }

    class PartyTestCase extends PairTestCase {
        async test_marks_are_fully_visible() {
            for (const { title, personas } of this.recipes) {
                await this.subTest(title, async () => {
                    for (const { partyMark } of personas) {
                        await expect(partyMark).toBeFullyVisible();
                    }
                });
            }
        }
    }

    class OneListTestCase extends PairTestCase {
        get recipes() {
            return findRecipes(this.list);
        }

        async test_list_is_below_the_tabs() {
            await expect(this.list).toBeBelow(this.tabs);
        }

        async test_list_meets_the_borders_of_the_panel() {
            await expect(this.list).toMeetLeftBorderOf(this.panel);
            await expect(this.list).toMeetRightBorderOf(this.panel);
        }
    }

    class FuseMeTestCase extends OneListTestCase {
        get list() {
            return this.fuseMe;
        }
    }

    class AsComponentTestCase extends OneListTestCase {
        async setupClass() {
            const name = "As a component";
            await userEvent.click(this.canvas.getByRole("tab", { name }));

            await super.setupClass();
        }

        get list() {
            return this.asComponent;
        }
    }

    class iPadTestCase extends PairTestCase {
        get recipes() {
            return [this.fuseMe, this.asComponent].flatMap(findRecipes);
        }

        async test_lists_are_side_by_side() {
            await expect(this.fuseMe).toBeAdjacentTo(this.asComponent);
            await expectDiscreteBoundaries(this.fuseMe, this.asComponent);
        }

        async test_lists_meet_each_other_and_the_borders_of_the_panel() {
            await expect(this.fuseMe).toMeetLeftBorderOf(this.panel);
            await expect(this.asComponent).toBeDirectlyRightOf(this.fuseMe);
            await expect(this.asComponent).toMeetRightBorderOf(this.panel);
        }
    }

    class SpecialRecipeTestCase extends RecipeTestCase {
        async test_personas_are_one_below_the_other() {
            for (const { title, personas } of this.recipes) {
                const [, ...lowerPersonas] = personas;

                await this.subTest(title, async () => {
                    for (const { element } of lowerPersonas) {
                        const above = element.previousElementSibling;

                        await expect(element).toBeBelow(above);
                    }
                });
            }
        }

        async test_levels_line_up_right_of_the_names() {
            for (const { title, personas } of this.recipes) {
                const [first] = personas;

                await this.subTest(title, async () => {
                    for (const { name, level } of personas) {
                        await expect(level).toBeAdjacentTo(name);
                        await expect(level).toBeRightOf(name);
                        await expect(level).rightAlignedWith(first.level);
                    }
                });
            }
        }

        async test_personas_meet_the_borders_of_their_list() {
            for (const { title, list, personas } of this.recipes) {
                await this.subTest(title, async () => {
                    for (const { element } of personas) {
                        await expect(element).toMeetLeftBorderOf(list);
                        await expect(element).toMeetRightBorderOf(list);
                    }
                });
            }
        }

        async test_cards_and_levels_are_clear_of_the_sides_of_the_list() {
            for (const { title, list, personas } of this.recipes) {
                await this.subTest(title, async () => {
                    for (const { card, level } of personas) {
                        await expect(card).toBeClearOfSidesOf(list);
                        await expect(level).toBeClearOfSidesOf(list);
                    }
                });
            }
        }
    }

    class Recipe {
        constructor(element) {
            this.element = element;
        }

        get list() {
            return this.element.parentElement;
        }

        get personas() {
            const elements = this.element.querySelectorAll(
                "ingredient, result",
            );

            return [...elements].map((element) => new RecipePersona(element));
        }

        get operator() {
            return domSearch(this.element, "operator");
        }

        get title() {
            const names = this.personas.map(({ name }) => name.textContent);

            return names.join(", ");
        }
    }

    class RecipePersona {
        constructor(element) {
            this.element = element;
        }

        get card() {
            return domSearch(this.element, "compendium-card");
        }

        get partyMark() {
            return domSearch(this.card, "party-mark");
        }

        get name() {
            return domSearch(this.element, "name");
        }

        get level() {
            return domSearch(this.element, "level");
        }
    }

    function findRecipes(list) {
        const elements = list.querySelectorAll("pair, fusion, special-recipe");

        return [...elements].map((element) => new Recipe(element));
    }

    const { Story } = defineMeta({
        title: "personas/detail/fusions/widths",
        tags: ["!test"],
        component: Fusions,
        render: renderFusions,
        beforeEach: prepareRecipes,
        args: { persona: fixture.jackFrost, role: "tabpanel" },
        decorators: [defaultViewport],
        ...defaultView(everyPersonaRegistered),
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(FuseMeTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(iPadTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(FuseMeTestCase)}
/>

<Story
    name="iPhone, as a component"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(AsComponentTestCase)}
/>

<Story
    name="computer, as a component"
    tags={["computer"]}
    play={storyTest(AsComponentTestCase)}
/>

<Story
    name="iPhone, special recipe"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    args={blackFrost}
    play={storyTest(SpecialRecipeTestCase)}
/>

<Story
    name="iPad, special recipe"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    args={blackFrost}
    play={storyTest(SpecialRecipeTestCase)}
/>

<Story
    name="computer, special recipe"
    tags={["computer"]}
    args={blackFrost}
    play={storyTest(SpecialRecipeTestCase)}
/>

<Story
    name="iPhone, with every Persona in the party"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    beforeEach={addEveryPersonaToParty}
    play={storyTest(PartyTestCase)}
/>

<Story
    name="iPad, with every Persona in the party"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    beforeEach={addEveryPersonaToParty}
    play={storyTest(PartyTestCase)}
/>

<Story
    name="computer, with every Persona in the party"
    tags={["!dev", "computer"]}
    beforeEach={addEveryPersonaToParty}
    play={storyTest(PartyTestCase)}
/>

<Story
    name="iPhone, the longest names"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyPersonaShown}
    args={{ persona: longestPair.result }}
    beforeEach={prepareLongestPair}
    play={storyTest(FuseMeTestCase)}
/>

<Story
    name="iPad, the longest names"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyPersonaShown}
    args={{ persona: longestPair.result }}
    beforeEach={prepareLongestPair}
    play={storyTest(iPadTestCase)}
/>

<Story
    name="computer, the longest names"
    tags={["!dev", "computer"]}
    parameters={everyPersonaShown}
    args={{ persona: longestPair.result }}
    beforeEach={prepareLongestPair}
    play={storyTest(FuseMeTestCase)}
/>

<Story
    name="iPhone, the longest names as a component"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyPersonaShown}
    args={{ persona: longestPair.partner }}
    beforeEach={prepareLongestPair}
    play={storyTest(AsComponentTestCase)}
/>

<Story
    name="iPad, the longest names as a component"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyPersonaShown}
    args={{ persona: longestPair.partner }}
    beforeEach={prepareLongestPair}
    play={storyTest(iPadTestCase)}
/>

<Story
    name="computer, the longest names as a component"
    tags={["!dev", "computer"]}
    parameters={everyPersonaShown}
    args={{ persona: longestPair.partner }}
    beforeEach={prepareLongestPair}
    play={storyTest(AsComponentTestCase)}
/>

<Story
    name="iPhone, special recipe with the longest name"
    tags={["!dev", "iPhone"]}
    globals={viewportFor("iphone14pro")}
    parameters={everyPersonaShown}
    args={{ persona: longestSpecial }}
    beforeEach={prepareLongestSpecial}
    play={storyTest(SpecialRecipeTestCase)}
/>

<Story
    name="iPad, special recipe with the longest name"
    tags={["!dev", "iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    parameters={everyPersonaShown}
    args={{ persona: longestSpecial }}
    beforeEach={prepareLongestSpecial}
    play={storyTest(SpecialRecipeTestCase)}
/>

<Story
    name="computer, special recipe with the longest name"
    tags={["!dev", "computer"]}
    parameters={everyPersonaShown}
    args={{ persona: longestSpecial }}
    beforeEach={prepareLongestSpecial}
    play={storyTest(SpecialRecipeTestCase)}
/>
