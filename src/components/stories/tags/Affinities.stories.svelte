<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { pixie, blackFrost } from "@js/persona/test/fixtures.js";

    import PersonaList from "../../personas/PersonaList.svelte";
    import ElementalAffinities from "../../personas/ElementalAffinities.svelte";

    const { Story } = defineMeta({
        title: "Tags/Affinities",
        render: inListAndPage,
    });
</script>

{#snippet inListAndPage(args)}
    <main>
        <PersonaList personas={[args.persona]} />

        <persona>
            <ElementalAffinities {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Weak and resist" args={{ persona: pixie }} />
<Story name="Null, drain, weak and repel" args={{ persona: blackFrost }} />
