<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import {
        iPhone,
        iPadPortrait,
        iPhoneLandscape,
        defaultView,
        onOfferedScreen,
    } from "@viewport";

    import {
        loadGame,
        onItsPage,
        personasPage,
    } from "./PersonasPage.stories.svelte";

    const { Story } = defineMeta({
        title: "personas/listView/narrow",
        render: onItsPage,
        beforeEach: loadGame,
        decorators: [onOfferedScreen],
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
            viewport: { options: { iPhone, iPadPortrait, iPhoneLandscape } },
        }),
    });
</script>

<Story name="Default" />
