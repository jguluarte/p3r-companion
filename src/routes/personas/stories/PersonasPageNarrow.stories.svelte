<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView, narrowScreens, showScreenFromMenu } from "@viewport";

    import {
        loadGame,
        renderPage,
        personasPage,
    } from "./PersonasPage.stories.svelte";

    const { Story } = defineMeta({
        title: "personas/listView/narrow",
        render: renderPage,
        beforeEach: loadGame,
        decorators: [showScreenFromMenu],
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
            viewport: { options: narrowScreens },
        }),
    });
</script>

<Story name="Default" />
