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

    const everyPersona = Game.new().personas;
    const fortuna = everyPersona.find(({ name }) => name === "Fortuna");

    function registering(...names) {
        const game = new Game(everyPersona, { persona: names });
        const page = { data: { game } };

        return { sveltekit_experimental: { state: { page } } };
    }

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

<Story
    name="Special fusion, every ingredient registered"
    args={{ persona: fortuna }}
    parameters={registering("Angel", "Silky", "Unicorn")}
/>

<Story
    name="Special fusion, some ingredients registered"
    args={{ persona: fortuna }}
    parameters={registering("Angel", "Silky")}
/>

<Story
    name="Special fusion, no ingredient registered"
    args={{ persona: fortuna }}
    parameters={registering()}
/>
