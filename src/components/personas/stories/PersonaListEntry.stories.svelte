<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { all as allViewports } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import PersonaListEntry from "../PersonaListEntry.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaListEntry",
        component: PersonaListEntry,
        render: inList,
        parameters: { viewport: { options: allViewports } },
    });
</script>

{#snippet inList(args)}
    <main>
        <PersonaList personas={[args.persona]} />
    </main>
{/snippet}

<Story name="Normal" args={{ persona: fixture.jackFrost }} />
