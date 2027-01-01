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

    import { arcanaChart } from "./Fusions.stories.svelte";
    import LockedFusions from "../fusions/LockedFusions.svelte";

    const { pixie, silky, omoikane, jackFrost } = fixture;

    const personas = [pixie, silky, omoikane, jackFrost];
    const atLevel7 = { save: { player_level: 7 } };

    class LockedFusionsTestCase extends TestCase {
        async setupClass() {
            await document.fonts.ready;

            this.panel = domSearch(this.canvasElement, "fusions");
            this.prerequisites = domSearch(this.panel, "prerequisites");
            this.recipes = domSearch(this.panel, "group");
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

        async test_recipes_fit_in_the_panel() {
            await expect(this.recipes).containedInside(this.panel);
        }
    }

    const { Story } = defineMeta({
        title: "personas/detail/fusions/locked/layout",
        tags: ["!test"],
        component: LockedFusions,
        render: renderLockedFusions,
        beforeEach: prepareGame({ personas, arcanaChart }),
        args: { persona: jackFrost, role: "tabpanel" },
        decorators: [defaultViewport],
        ...defaultView(atLevel7),
    });
</script>

{#snippet renderLockedFusions(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <LockedFusions {...args} />
        </persona>
    </main>
{/snippet}

<Story
    name="iPhone"
    tags={["iPhone"]}
    globals={viewportFor("iphone14pro")}
    play={storyTest(LockedFusionsTestCase)}
/>

<Story
    name="iPad"
    tags={["iPadPortrait"]}
    globals={viewportFor("ipad11p")}
    play={storyTest(LockedFusionsTestCase)}
/>

<Story
    name="computer"
    tags={["computer"]}
    play={storyTest(LockedFusionsTestCase)}
/>
