<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import PersonasPage from "../../routes/personas/+page.svelte";

    const personas = [
        fixture.pixie,
        fixture.nekomata,
        fixture.jackFrost,
        fixture.jackOLantern,
        fixture.kingFrost,
    ];

    const game = new Game({ personas, schedule: april21.activities });

    const header = $state({ height: 0 });

    const personasPage = { route: { id: "/personas" }, data: { game } };

    const save = { persona: [fixture.pixie.name] };
    const saveFile = new SaveFile({ save });

    const withPixie = new Game({
        personas,
        saveFile,
        schedule: april21.activities,
    });

    const pixieRegistered = { data: { game: withPixie } };

    const { Story } = defineMeta({
        title: "Personas page",
        render: onItsPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: personasPage } },
        }),
    });

    async function searchFrost({ canvas, userEvent }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Frost");
    }
</script>

{#snippet onItsPage()}
    <Header
        game={page.data.game}
        showActiveSchedule={() => {}}
        bind:height={header.height}
    />

    <main style:--header-height="{header.height}px">
        <PersonasPage data={page.data} />
    </main>
{/snippet}

<Story name="Every Persona" />

<Story
    name="Pixie registered"
    parameters={{
        sveltekit_experimental: { state: { page: pixieRegistered } },
    }}
/>

<Story name="Searched by name" play={searchFrost} />
