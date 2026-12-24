<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { all as allViewports } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";

    const { Story } = defineMeta({
        title: "Personas/PersonaList",
        component: PersonaList,
        render: inMain,
        parameters: { viewport: { options: allViewports } },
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
