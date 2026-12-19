<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { pixie, blackFrost } from "@js/persona/test/fixtures.js";

    import ElementalAffinities from "../ElementalAffinities.svelte";

    const { Story } = defineMeta({
        title: "Personas/ElementalAffinities",
        component: ElementalAffinities,
        render: inPersona,
    });
</script>

{#snippet inPersona(args)}
    <main>
        <persona data-arcana={args.persona.arcana.name}>
            <ElementalAffinities {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Weak and resist" args={{ persona: pixie }} />
<Story name="Null, drain, weak and repel" args={{ persona: blackFrost }} />
