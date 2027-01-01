<script>
    import { page } from "$app/state";
    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let {
        title,
        intro,
        recipes,
        row,
        filterBy,
        listPersonas = (recipe) => recipe,
        ...panel
    } = $props();

    const { game } = page.data;

    const filter = new NameFilter();

    function levelFilter(recipe) {
        return game.areLevelAppropriate(listPersonas(recipe));
    }

    function searchFilter(recipe) {
        return !filterBy || filter.matchesAny(...filterBy(recipe));
    }

    const levelAppropriate = $derived(recipes.filter(levelFilter));
    const shouldKeepLeveling = $derived(
        recipes.length > 0 && levelAppropriate.length === 0
    );
</script>

<group {...panel}>
    <title>{title}</title>

    {#if shouldKeepLeveling}
        <none>Keep leveling!</none>
    {:else}
        {#if filterBy}
            <NameSearch {filter} />
        {/if}

        {#if intro}
            <intro>{intro}</intro>
        {/if}

        {#each levelAppropriate.filter(searchFilter) as recipe (recipe)}
            {@render row(recipe)}
        {:else}
            <none>{recipes.length ? "None" : "No recipe you can make yet"}</none>
        {/each}
    {/if}
</group>
