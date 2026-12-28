<script>
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { title, intro, recipes, row, filterBy, ...panel } = $props();

    const filter = new NameFilter();

    function searchFilter(recipe) {
        return !filterBy || filter.matchesAny(...filterBy(recipe));
    }
</script>

<group {...panel}>
    <title>{title}</title>

    {#if filterBy}
        <search-field>
            <input
                type="search"
                placeholder="Filter by name"
                bind:value={filter.text}
            />
        </search-field>
    {/if}

    {#if intro}
        <intro>{intro}</intro>
    {/if}

    {#each recipes.filter(searchFilter) as recipe (recipe)}
        {@render row(recipe)}
    {:else}
        <none>None</none>
    {/each}
</group>
