<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaDetail from "../PersonaDetail.svelte";

    const personas = [
        fixture.pixie,
        fixture.silky,
        fixture.omoikane,
        fixture.jackFrost,
    ];

    const registered = [fixture.pixie.name, fixture.omoikane.name];

    const game = new Game(personas, { persona: registered });
    const page = { data: { game } };

    const { Story } = defineMeta({
        title: "Personas/PersonaDetail",
        component: PersonaDetail,
        render: inMain,
        parameters: { sveltekit_experimental: { state: { page } } },
    });
</script>

{#snippet inMain(args)}
    <main>
        <PersonaDetail {...args} />
    </main>
{/snippet}

<Story name="PersonaDetail" args={{ persona: fixture.jackFrost }} />

<Story name="Recipes using a Persona" args={{ persona: fixture.omoikane }} />
