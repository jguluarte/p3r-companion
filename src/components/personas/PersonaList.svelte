<script>
    import { RESISTIBLE_ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas, search, hidden } = $props();
</script>

<persona-list>
    <columns>
        {@render search?.()}

        <level>Lvl</level>
        <heading>Persona</heading>
        <arcana>Arcana</arcana>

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

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {:else}
        <none>None</none>
    {/each}

    {@render hidden?.()}
</persona-list>
