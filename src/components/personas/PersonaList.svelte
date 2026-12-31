<script>
    import { RESISTIBLE_ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas, search, hiddenCount, showHidden } = $props();
</script>

<persona-list>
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

    {#if hiddenCount}
        <hidden>
            <button onclick={showHidden}>{hiddenCount} hidden.</button>
        </hidden>
    {/if}
</persona-list>
