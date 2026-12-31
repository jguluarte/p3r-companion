<script>
    import { PERSONA_COLUMN, RESISTIBLE_ELEMENT } from "@constants";

    import Persona from "./PersonaListEntry.svelte";

    let { personas, sort, search, hidden } = $props();

    const { level, name, arcana } = PERSONA_COLUMN;
</script>

{#snippet title(text, column)}
    {#if sort}
        <button onclick={() => sort.toggle(column)}>{text}</button>
    {:else}
        {text}
    {/if}
{/snippet}

<persona-list>
    <columns role="row">
        {@render search?.()}

        <level role="columnheader" aria-sort={sort?.directionFor(level)}>
            {@render title("Lvl", level)}
        </level>
        <heading role="columnheader" aria-sort={sort?.directionFor(name)}>
            {@render title("Persona", name)}
        </heading>
        <arcana role="columnheader" aria-sort={sort?.directionFor(arcana)}>
            {@render title("Arcana", arcana)}
        </arcana>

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
