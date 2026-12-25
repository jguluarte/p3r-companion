<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import PersonaListEntry from "../PersonaListEntry.svelte";

    const save = { persona: [fixture.jackFrost.name] };
    const registered = { data: { game: new Game({ save }) } };

    const { Story } = defineMeta({
        title: "Personas/PersonaListEntry",
        component: PersonaListEntry,
        render: inList,
        ...defaultView(),
    });
</script>

{#snippet inList(args)}
    <main>
        <PersonaList personas={[args.persona]} />
    </main>
{/snippet}

<Story name="Normal" args={{ persona: fixture.jackFrost }} />

<Story
    name="Registered"
    args={{ persona: fixture.jackFrost }}
    parameters={{ sveltekit_experimental: { state: { page: registered } } }}
/>
