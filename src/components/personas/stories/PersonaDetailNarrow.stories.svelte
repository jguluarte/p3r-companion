<script module>
    import { linkTo } from "@storybook/addon-links";
    import { useEffect } from "storybook/preview-api";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import * as fixture from "@js/persona/test/fixtures.js";
    import {
        iPhone,
        iPadPortrait,
        iPhoneLandscape,
        defaultView,
        onOfferedScreen,
    } from "@viewport";

    import PersonaDetail from "../PersonaDetail.svelte";
    import {
        page,
        onItsPage,
        loadNormalFusion,
        jackFrostWithPrerequisites,
    } from "./PersonaDetail.stories.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail/Narrow",
        component: PersonaDetail,
        render: onItsPage,
        beforeEach: loadNormalFusion,
        args: { persona: fixture.jackFrost },
        decorators: [onOfferedScreen],
        ...defaultView({
            sveltekit_experimental: { state: { page } },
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

<Story
    name="Unmet prerequisites, Fusion"
    args={{ persona: jackFrostWithPrerequisites }}
    play={chooseFusion}
/>
