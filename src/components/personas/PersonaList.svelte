<script>
    import { ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";
    import ElementIcon from "@components/ElementIcon.svelte";

    let { personas } = $props();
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

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
