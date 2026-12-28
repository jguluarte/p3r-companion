<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView, narrowScreens, showOfferedScreen } from "@viewport";

    import {
        loadGame,
        renderPage,
        personasPage,
    } from "./PersonasPage.stories.svelte";

    const { Story } = defineMeta({
        title: "personas/listView/narrow",
        render: renderPage,
        beforeEach: loadGame,
        decorators: [showOfferedScreen],
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
            viewport: { options: narrowScreens },
        }),
    });
</script>

<Story name="Default" />
