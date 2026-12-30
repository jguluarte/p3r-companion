<script>
    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let {
        title,
        intro,
        recipes,
        row,
        filterBy,
        ...panel
    } = $props();

    const filter = new NameFilter();

    function searchFilter(recipe) {
        return !filterBy || filter.matchesAny(...filterBy(recipe));
    }
</script>

<group {...panel}>
    <title>{title}</title>

    {#if filterBy}
        <NameSearch {filter} />
    {/if}

    {#if intro}
        <intro>{intro}</intro>
    {/if}

    {#each recipes.filter(searchFilter) as recipe (recipe)}
        {@render row(recipe)}
    {:else}
        <none>{recipes.length ? "None" : "No recipe you can make yet"}</none>
    {/each}
</group>
