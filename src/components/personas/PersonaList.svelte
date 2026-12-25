<script>
    import { ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";
    import ElementIcon from "@components/ElementIcon.svelte";

    let { personas } = $props();

    // the first of a run of Personas of one Arcana, which heads the run
    const opensArcana = (index) => {
        return personas[index].arcana !== personas[index - 1]?.arcana;
    };
</script>

<persona-list>
    <columns>
        <heading>Persona</heading>
        <level>Lvl</level>
        <elemental-affinities>
            {#each Object.values(ELEMENT) as element (element)}
                <ElementIcon {element} title={element} />
            {/each}
        </elemental-affinities>
    </columns>

    {#each personas as persona, index (persona.name)}
        {#if opensArcana(index)}
            <arcana data-arcana={persona.arcana}>{persona.arcana}</arcana>
        {/if}

        <Persona {persona} />
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
