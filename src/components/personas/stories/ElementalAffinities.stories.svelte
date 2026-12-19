<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { AFFINITY, ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { pixie, blackFrost, raw } from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";

    const { Story } = defineMeta({
        title: "Personas/ElementalAffinities",
        component: ElementalAffinities,
        render: inPersona,
    });

    const pixieWith = (affinity) => {
        const affinities = Object.values(ELEMENT).map(
            (element) => [element.name, affinity.name],
        );

        return Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity.name} to all`,
            affinities: Object.fromEntries(affinities),
        });
    };

    const pixies = Object.values(AFFINITY).map(pixieWith);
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

<Story name="Each affinity on every element" asChild>
    <main>
        {#each pixies as persona (persona.name)}
            <persona data-arcana={persona.arcana.name}>
                <ElementalAffinities {persona} />
            </persona>
        {/each}
    </main>
</Story>

<Story name="Each affinity on every element, in the list" asChild>
    <main>
        <PersonaList personas={pixies} />
    </main>
</Story>
