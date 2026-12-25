<script>
    import { ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas, nameFilter } = $props();
</script>

<persona-list>
    <list-head>
        <columns>
            <name>Name</name>
            <arcana>Arcana</arcana>
            <level>Lvl</level>

            <elemental-affinities>
                {#each Object.values(ELEMENT) as element (element)}
                    <element data-element={element}>{element}</element>
                {/each}
            </elemental-affinities>
        </columns>

        {#if nameFilter}
            <filters>
                <name>{@render nameFilter()}</name>
            </filters>
        {/if}
    </list-head>

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
