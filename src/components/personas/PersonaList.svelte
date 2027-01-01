<script>
    import { DropOrder } from "@js/drop_order.js";
    import { RESISTIBLE_ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas, search } = $props();

    const dropOrder = new DropOrder("tags", "arcana", "affinity-column");
</script>

<persona-list {@attach dropOrder.fit}>
    <columns>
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

    {#if search}
        <search>
            {@render search()}
        </search>
    {/if}

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {:else}
        <none>None</none>
    {/each}
</persona-list>
