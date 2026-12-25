<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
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
</script>

{#snippet inMain(args)}
    <main>
        <PersonaList {...args} />
    </main>
{/snippet}

<Story name="Normal, DLC and Special" args={{ personas }} />

<Story name="No Persona" args={{ personas: [] }} />
