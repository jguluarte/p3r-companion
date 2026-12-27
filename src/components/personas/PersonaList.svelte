<script>
    import { RESISTIBLE_ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas, search } = $props();
</script>

<persona-list>
    <columns>
        <heading>Persona</heading>
        <arcana>Arcana</arcana>
        <level>Lvl</level>

        <elemental-affinities>
            {#each Object.values(RESISTIBLE_ELEMENT) as element (element)}
                <element
                    data-element={element}
                    aria-label={element}
                    title={element}
                    role="img"
                ></element>
            {/each}
        </elemental-affinities>
    </columns>

    {#if search}
        <search>
            {@render search()}
        </search>
    {/if}

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
