<script module>
    import { linkTo } from "@storybook/addon-links";
    import { useEffect } from "storybook/preview-api";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import {
        iPhone,
        iPadPortrait,
        iPhoneLandscape,
        defaultView,
        onOfferedScreen,
    } from "@viewport";

    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";

    import PersonaDetail from "../PersonaDetail.svelte";
    import {
        onPage,
        onItsPage,
        personaPage,
        loadGame,
        jackFrostWithPrerequisites,
    } from "./PersonaDetail.stories.svelte";

    const { Story } = defineMeta({
        title: "personas/detail/narrow",
        component: PersonaDetail,
        render: onItsPage,
        beforeEach: loadGame,
        args: { name: "Jack Frost" },
        decorators: [onOfferedScreen],
        ...defaultView({
            sveltekit_experimental: { state: { page: personaPage } },
            viewport: { options: { iPhone, iPadPortrait, iPhoneLandscape } },
        }),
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
    }

    const inEachOthersRecipes = [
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

    async function loadRecipes({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const arcanaChart = await loadArcanaChartFromYAML();

        data.game = new Game({
            personas: inEachOthersRecipes,
            arcanaChart,
            schedule: data.timeline.activities,
            saveFile: new SaveFile(),
        });
    }

    const withSpecialRecipe = { name: fixture.blackFrost.name };
</script>

<Story name="Battle" decorators={[tabsChooseStories]} />
<Story name="Fusion" play={chooseFusion} decorators={[tabsChooseStories]} />

<Story
    name="Fusion as a component"
    beforeEach={loadRecipes}
    play={chooseFusionAsAComponent}
/>

<Story
    name="Fusion special"
    args={withSpecialRecipe}
    beforeEach={loadRecipes}
    play={chooseFusion}
/>

<Story name="Unmet prerequisites, Fusion" play={chooseFusion} asChild>
    {@render onPage(jackFrostWithPrerequisites)}
</Story>
