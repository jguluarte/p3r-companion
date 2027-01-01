<script module>
    import { expect } from "storybook/test";
    import { linkTo } from "@storybook/addon-links";
    import { useEffect } from "storybook/preview-api";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, showScreenFromMenu } from "@viewport";

    import * as fixture from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import PersonaDetail from "../PersonaDetail.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import {
        save,
        detailPage,
        renderPage,
        personaPage,
        loadGame,
        jackFrostWithPrerequisites,
    } from "./PersonaDetail.stories.svelte";

    const { Story } = defineMeta({
        title: "personas/detail/narrow",
        component: PersonaDetail,
        render: renderPage,
        beforeEach: loadGame,
        args: { name: "Jack Frost" },
        decorators: [showScreenFromMenu],
        ...defaultView({ page: personaPage }),
    });

    function tabsChooseStories(story, { title, canvasElement }) {
        useEffect(() => {
            const choose = ({ target }) => {
                const tab = target.closest('[role="tab"]')?.textContent.trim();
                if (tab) linkTo(title, tab)();
            };

            canvasElement.addEventListener("click", choose);
            return () => canvasElement.removeEventListener("click", choose);
        }, []);

        return story();
    }

    function chooseFusion({ canvas }) {
        canvas.getByRole("tab", { name: "Fusion", hidden: true }).click();
    }

    async function chooseFusionAsAComponent(context) {
        chooseFusion(context);

        const name = "As a component";
        const tab = await context.canvas.findByRole("tab", { name, hidden: true });

        tab.click();

        return context.canvas.findByRole("tabpanel", { name });
    }

    async function expectPartners(context) {
        const panel = await chooseFusionAsAComponent(context);

        await expect(panel.querySelector("fusion")).toBeTruthy();
    }

    async function expectNoRecipeYet(context) {
        const panel = await chooseFusionAsAComponent(context);

        await expect(panel.querySelector("none")).toBeTruthy();
    }

    const personas = [
        fixture.pixie,
        fixture.nekomata,
        fixture.silky,
        fixture.omoikane,
        fixture.forneus,
        fixture.jackFrost,
        fixture.jackOLantern,
        fixture.kingFrost,
        fixture.blackFrost,
    ];

    const arcanaChart = await loadArcanaChartFromYAML();

    const prepareRecipes = prepareGame({
        personas,
        arcanaChart,
    });

    const prepareUnmetPrerequisites = prepareGame({
        personas: [
            fixture.pixie,
            fixture.silky,
            fixture.omoikane,
            jackFrostWithPrerequisites,
        ],
        arcanaChart,
    });

    const jackFrostPartners = [
        fixture.kingFrost.name,
        fixture.blackFrost.name,
    ];
</script>

<Story name="Battle" decorators={[tabsChooseStories]} />
<Story name="Fusion" play={chooseFusion} decorators={[tabsChooseStories]} />

<Story
    name="Fusion as a component"
    parameters={{ save: { persona: jackFrostPartners } }}
    beforeEach={prepareRecipes}
    play={expectPartners}
    asChild
>
    {@render detailPage(fixture.jackFrost)}
</Story>

<Story
    name="Fusion as a component, no partner registered"
    beforeEach={prepareRecipes}
    play={expectNoRecipeYet}
    asChild
>
    {@render detailPage(fixture.jackFrost)}
</Story>

<Story
    name="Fusion special"
    args={{ name: fixture.blackFrost.name }}
    beforeEach={prepareRecipes}
    play={chooseFusion}
/>

<Story
    name="Unmet prerequisites, Fusion"
    parameters={{ save }}
    beforeEach={prepareUnmetPrerequisites}
    play={chooseFusion}
    asChild
>
    {@render detailPage(jackFrostWithPrerequisites)}
</Story>
