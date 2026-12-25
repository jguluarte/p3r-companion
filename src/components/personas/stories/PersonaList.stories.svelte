<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaList",
        component: PersonaList,
        render: inMain,
        ...defaultView(),
    });

    const personas = [
        fixture.arsene,
        fixture.blackFrost,
        fixture.nekomata,
        fixture.jackFrost,
        fixture.pixie,
    ];

    const save = { persona: [fixture.pixie.name, fixture.nekomata.name] };
    const game = new Game({ save });
    const withTwoRegistered = { state: { page: { data: { game } } } };
</script>

{#snippet inMain(args)}
    <main>
        <PersonaList {...args} />
    </main>
{/snippet}

<Story name="Normal, DLC and Special" args={{ personas }} />

<Story
    name="Two registered"
    args={{ personas }}
    parameters={{ sveltekit_experimental: withTwoRegistered }}
/>

<Story name="No Persona" args={{ personas: [] }} />
