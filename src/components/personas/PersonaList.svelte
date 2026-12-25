<script>
    import { ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas } = $props();

    const elements = Object.values(ELEMENT);
    const byArcana = (persona) => persona.arcana;
    const arcanaBands = $derived(Map.groupBy(personas, byArcana));
</script>

<persona-list>
    <columns>
        <heading>Persona</heading>
        <level>Level</level>

        <elemental-affinities aria-label="Affinities">
            {#each elements as element (element)}
                <element
                    data-element={element}
                    aria-label={element}
                    title={element}
                    role="img"
                ></element>
            {/each}
        </elemental-affinities>
    </columns>

    {#each arcanaBands as [arcana, members] (arcana)}
        <arcana-band data-arcana={arcana}>
            <arcana>{arcana}</arcana>
        </arcana-band>

        {#each members as persona (persona.name)}
            <Persona {persona} />
        {/each}
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
