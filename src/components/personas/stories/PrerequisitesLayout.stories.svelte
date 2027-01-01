<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, defaultViewport } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import { prepareGame } from "@components/stories/game.js";
    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
    } from "@components/stories/test-case.js";

    import Fusions from "../fusions/Fusions.svelte";
    import { arcanaChart, renderFusions } from "./Fusions.stories.svelte";

    const { pixie, silky, omoikane, jackFrost } = fixture;

    const personas = [pixie, silky, omoikane, jackFrost];
    const atLevel7 = { save: { player_level: 7 } };

    class PrerequisitesTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.panel = domSearch(this.canvasElement, "fusions");
            this.prerequisites = domSearch(this.panel, "prerequisites");
            this.recipes = domSearch(this.panel, "group");
            this.search = domSearch(this.recipes, "search-field input");
        }

        async test_panel_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_recipes_are_below_the_prerequisites() {
            await expect(this.recipes).toBeBelow(this.prerequisites);
        }

        async test_prerequisites_fit_in_the_panel() {
            await expect(this.prerequisites).containedInside(this.panel);
        }

        async test_prerequisites_are_clear_of_the_borders() {
            for (const row of this.prerequisites.children) {
                await expect(row).toBeClearOfSidesOf(this.prerequisites);
            }
        }

        async test_recipes_fit_in_the_panel() {
            await expect(this.recipes).containedInside(this.panel);
        }

        async test_a_lone_list_meets_the_borders_of_the_panel() {
            await expect(this.recipes).toMeetLeftBorderOf(this.panel);
            await expect(this.recipes).toMeetRightBorderOf(this.panel);
        }

        async test_a_lone_lists_title_is_clear_of_the_borders() {
            const title = document.createRange();
            title.selectNodeContents(domSearch(this.recipes, "title"));

            await expect(title).toBeClearOfSidesOf(this.recipes);
        }

        async test_a_lone_lists_search_is_clear_of_the_borders() {
            await expect(this.search).toBeClearOfSidesOf(this.recipes);
        }
    }

    const { Story } = defineMeta({
        title: "personas/detail/fusions/prerequisites/layout",
        tags: ["!test"],
        component: Fusions,
        render: renderFusions,
        beforeEach: prepareGame({ personas, arcanaChart }),
        args: { persona: jackFrost, role: "tabpanel" },
        decorators: [defaultViewport],
        ...defaultView(atLevel7),
    });
</script>

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(PrerequisitesTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(PrerequisitesTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(PrerequisitesTestCase)}
/>
