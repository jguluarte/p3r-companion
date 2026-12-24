<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";

    import PersonaDetail from "../PersonaDetail.svelte";

    const registeredInApril = [
        "Pixie",
        "Silky",
        "Angel",
        "Orpheus",
        "Forneus",
        "Apsaras",
        "Ara Mitama",
    ];

    const game = new Game(Game.new().personas, registeredInApril);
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

<Story name="PersonaDetail" args={{ persona: game.persona("Jack Frost") }} />
