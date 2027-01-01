<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, defaultViewport } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import {
        TestCase,
        domSearch,
        storyTest,
        viewportFor,
    } from "@components/stories/test-case.js";

    import Fusions from "../fusions/Fusions.svelte";
    import { renderFusions, prepareRecipes } from "./Fusions.stories.svelte";

    const atLevel7 = { player_level: 7, persona: [] };

    class DisabledTestCase extends TestCase {
        constructor(story) {
            super(story);

            this.canvas = story.canvas;
        }

        async setupClass() {
            await document.fonts.ready;

            const { canvas } = this;

            this.panel = domSearch(this.canvasElement, "fusions");
            this.fuseMe = canvas.getByRole("tabpanel", { name: "Fuse me" });
            this.asAComponent = canvas.getByRole("group", { hidden: true });
        }

        async test_panel_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_list_is_beside_fuse_me() {
            await expect(this.asAComponent).toBeDirectlyRightOf(this.fuseMe);
            await expect(this.asAComponent).toHaveSameHeightAs(this.fuseMe);
            await expect(this.asAComponent).toMeetRightBorderOf(this.panel);
        }

        async test_titles_share_a_baseline() {
            const title = domSearch(this.asAComponent, "title");
            const fuseMe = domSearch(this.fuseMe, "title");

            await expect(title).toShareBaselineWith(fuseMe);
        }

        async test_nothing_shows_under_the_title() {
            const none = domSearch(this.asAComponent, "none");

            await expect(none).not.toBeVisible();
        }

        async test_title_is_clear_of_the_borders() {
            const title = document.createRange();
            title.selectNodeContents(domSearch(this.asAComponent, "title"));

            await expect(title).toBeClearOfSidesOf(this.asAComponent);
        }
    }

    const { Story } = defineMeta({
        title: "personas/detail/fusions/asAComponent/layout",
        tags: ["!test"],
        component: Fusions,
        render: renderFusions,
        beforeEach: prepareRecipes,
        args: { persona: fixture.jackFrost, role: "tabpanel" },
        decorators: [defaultViewport],
        ...defaultView({ save: atLevel7 }),
    });
</script>

<Story
    name="iPad, disabled"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(DisabledTestCase)}
/>
