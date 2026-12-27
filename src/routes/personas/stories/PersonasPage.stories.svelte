<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import { timeline } from "@js/schedule/test/fixtures.js";

    import Layout from "@routes/+layout.svelte";
    import PersonasPage from "../+page.svelte";

    export const personasPage = { route: { id: "/personas" } };
    export { onItsPage, loadGame };

    async function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });

        data.game = new Game({
            personas: [...data.personas.values()],
            schedule: timeline.activities,
            saveFile,
        });
    }

    const { Story } = defineMeta({
        title: "personas/listView",
        excludeStories: ["personasPage", "onItsPage", "loadGame"],
        render: onItsPage,
        beforeEach: loadGame,
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
        }),
    });

    const everyPersonaShown = { save: { show_all_personas: true } };
    const pixieRegistered = { save: { persona: ["Pixie"] } };

    async function searchFrost({ canvas }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Frost");
    }
</script>

{#snippet onItsPage()}
    <Layout data={page.data}>
        <PersonasPage data={page.data} />
    </Layout>
{/snippet}

<Story name="Default" />

<Story
    name="settings.spoilers.shouldShowAllPersonas = true;"
    parameters={everyPersonaShown}
/>

<Story name="With Pixie registered" parameters={pixieRegistered} />

<Story name="Searched by name" play={searchFrost} />
