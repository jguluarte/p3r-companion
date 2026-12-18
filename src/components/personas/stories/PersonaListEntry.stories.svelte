<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaListEntry from "../PersonaListEntry.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaListEntry",
        component: PersonaListEntry,
        render: inList,
    });
</script>

{#snippet inList(args)}
    <main>
        <persona-list>
            <PersonaListEntry {...args} />
        </persona-list>
    </main>
{/snippet}

<Story name="Normal" args={{ persona: fixture.jackFrost }} />
<Story name="DLC" args={{ persona: fixture.arsene }} />
<Story name="Special" args={{ persona: fixture.blackFrost }} />
