<script module>
    import { defineMeta } from "@storybook/sveltekit";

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
            page: personasPage,
            viewport: { options: narrowScreens },
        }),
    });
</script>

<Story name="Default" />
