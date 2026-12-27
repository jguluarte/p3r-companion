<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { AFFINITY, RESISTIBLE_ELEMENT } from "@constants";
    import { Persona } from "@js/persona/persona.js";
    import { pixie, blackFrost, raw } from "@js/persona/test/fixtures.js";

    import PersonaList from "../PersonaList.svelte";
    import ElementalAffinities from "../ElementalAffinities.svelte";

    const { Story } = defineMeta({
        title: "Personas/ElementalAffinities",
        component: ElementalAffinities,
        render: inPersona,
        ...defaultView(),
    });

    const pixieWith = (affinity) => {
        const defenses = Object.values(RESISTIBLE_ELEMENT).map(
            (element) => [element, affinity],
        );

        return Persona.fromYAML({
            ...raw.pixie,
            name: `Pixie, ${affinity} to all`,
            defenses: Object.fromEntries(defenses),
        });
    };

    const pixies = Object.values(AFFINITY).map(pixieWith);
</script>

{#snippet inPersona(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <ElementalAffinities {...args} />
        </persona>
    </main>
{/snippet}

<Story name="Weak and resist" args={{ persona: pixie }} />
<Story name="Null, drain, weak and repel" args={{ persona: blackFrost }} />

{#snippet everyAffinity()}
    <main>
        {#each pixies as persona (persona.name)}
            <persona data-arcana={persona.arcana}>
                <ElementalAffinities {persona} />
            </persona>
        {/each}
    </main>
{/snippet}

<Story name="Each affinity on every element" template={everyAffinity} />

<Story name="Each affinity on every element, in the list" asChild>
    <main>
        <PersonaList personas={pixies} />
    </main>
</Story>
