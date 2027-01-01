<script>
    import { page } from "$app/state";
    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let {
        title,
        intro,
        recipes,
        row,
        isSearchable,
        listPersonas = (recipe) => recipe,
        ...panel
    } = $props();

    const { game } = page.data;

    const filter = new NameFilter();

    const levelFilter = (recipe) =>
        game.areLevelAppropriate(listPersonas(recipe));

    const searchFilter = (recipe) =>
        filter.matchesAny(...listPersonas(recipe));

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
        {#if isSearchable}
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
