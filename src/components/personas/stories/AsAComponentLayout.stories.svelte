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

    class KeepLevelingTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.panel = domSearch(this.canvasElement, "fusions");

            const lists = this.panel.querySelectorAll("group");
            [this.fuseMe, this.asComponent] = lists;
        }

        async test_panel_fits_the_screen() {
            await expect(document.documentElement).not.toOverflow();
        }

        async test_list_is_beside_fuse_me() {
            await expect(this.asComponent).toBeDirectlyRightOf(this.fuseMe);
            await expect(this.asComponent).toHaveSameHeightAs(this.fuseMe);
            await expect(this.asComponent).toMeetRightBorderOf(this.panel);
        }

        async test_titles_share_a_baseline() {
            const title = domSearch(this.asComponent, "title");
            const fuseMe = domSearch(this.fuseMe, "title");

            await expect(title).toShareBaselineWith(fuseMe);
        }

        async test_keep_leveling_is_below_the_title() {
            const title = domSearch(this.asComponent, "title");
            const none = domSearch(this.asComponent, "none");

            await expect(none).toHaveTextContent("Keep leveling!");
            await expect(none).toBeBelow(title);
        }

        async test_title_is_clear_of_the_borders() {
            const title = domSearch(this.asComponent, "title");

            const text = document.createRange();
            text.selectNodeContents(title);

            await expect(text).toBeClearOfSidesOf(this.asComponent);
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
    name="iPad, keep leveling"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(KeepLevelingTestCase)}
/>
