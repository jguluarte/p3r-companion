<script>
    import { ELEMENT } from "@constants";

    import ElementIcon from "./ElementIcon.svelte";
    import Persona from "./PersonaListEntry.svelte";

    let { personas, filters } = $props();
</script>

<persona-list>
    <columns>
        <arcana>Arcana</arcana>
        <heading>Persona</heading>
        <level>Lvl</level>

        <elemental-affinities>
            {#each Object.values(ELEMENT) as element (element)}
                <element title={element}><ElementIcon {element} /></element>
            {/each}
        </elemental-affinities>
    </columns>

    {@render filters?.()}

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
