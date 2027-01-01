<script>
    import { page } from "$app/state";
    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let {
        title,
        intro,
        recipes: all_recipes,
        row,
        listPersonas,
        isSearchable,
        ...panel
    } = $props();

    const { game } = page.data;

    const filter = new NameFilter();

    function levelFilter(recipe) {
        return game.isLevelAppropriate(listPersonas(recipe));
    }

    function searchFilter(recipe) {
        return filter.matchesAny(...listPersonas(recipe));
    }

    const recipes = $derived(all_recipes.filter(levelFilter));
</script>

<group aria-label={title} {...panel}>
    <title>{title}</title>

    {#if recipes.length}
        {#if isSearchable}
            <NameSearch {filter} />
        {/if}

        {#if intro}
            <intro>{intro}</intro>
        {/if}
    {/if}

    {#each recipes.filter(searchFilter) as recipe (recipe)}
        {@render row(recipe)}
    {:else}
        <none>{recipes.length ? "None" : "Keep leveling!"}</none>
    {/each}
</group>
