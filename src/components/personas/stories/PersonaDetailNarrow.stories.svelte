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

    import PersonaDetail from "../PersonaDetail.svelte";
    import {
        onPage,
        onItsPage,
        personaPage,
        loadNormalFusion,
        jackFrostWithPrerequisites,
    } from "./PersonaDetail.stories.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail/Narrow",
        component: PersonaDetail,
        render: onItsPage,
        beforeEach: loadNormalFusion,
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
</script>

<Story name="Battle" decorators={[tabsChooseStories]} />
<Story name="Fusion" play={chooseFusion} decorators={[tabsChooseStories]} />

<Story name="Unmet prerequisites, Fusion" play={chooseFusion} asChild>
    {@render onPage(jackFrostWithPrerequisites)}
</Story>
