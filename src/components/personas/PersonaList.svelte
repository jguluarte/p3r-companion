<script>
    import { ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas, nameFilter } = $props();
</script>

<persona-list>
    <columns>
        <heading class="arcana">Arcana</heading>
        <heading class="name">Persona</heading>
        <level>Lv</level>

        <elemental-affinities aria-hidden="true">
            {#each Object.values(ELEMENT) as element (element)}
                <element data-element={element} title={element}></element>
            {/each}
        </elemental-affinities>
    </columns>

    {#if nameFilter}
        <filters>
            <name>{@render nameFilter()}</name>
        </filters>
    {/if}

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
