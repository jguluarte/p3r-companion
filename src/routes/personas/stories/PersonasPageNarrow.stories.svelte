<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, showScreenFromMenu } from "@viewport";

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
        ...defaultView({ page: personasPage }),
    });
</script>

<Story name="Default" />
