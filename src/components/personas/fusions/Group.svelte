<script>
    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let {
        title,
        intro,
        recipes: all_recipes,
        row,
        listPersonas,
        levelFilter,
        partnerFilter = () => true,
        isSearchable,
        isDisabled,
        ...panel
    } = $props();

    const filter = new NameFilter();

    function searchFilter(recipe) {
        return filter.matchesAny(...listPersonas(recipe));
    }

    const withinLevel = $derived(all_recipes.filter(levelFilter));
    const recipes = $derived(withinLevel.filter(partnerFilter));

    const none = $derived.by(() => {
        if (recipes.length) return "None";
        if (!withinLevel.length) return "Keep leveling!";

        return "No recipe yet with the Personas you've registered";
    });
</script>

<group aria-label={title} aria-disabled={isDisabled || undefined} {...panel}>
    <title>{title}</title>

    {#if !isDisabled}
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
            <none>{none}</none>
        {/each}
    {/if}
</group>
