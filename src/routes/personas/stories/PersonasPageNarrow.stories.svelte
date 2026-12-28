<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView, narrowScreens, onOfferedScreen } from "@viewport";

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
            viewport: { options: narrowScreens },
        }),
    });
</script>

<Story name="Default" />
