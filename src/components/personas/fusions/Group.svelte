<script>
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { title, intro, recipes, row, filterBy, ...panel } = $props();

    const filter = new NameFilter();

    const matches = (recipe) => filter.matchesAny(...filterBy(recipe));

    const listed = $derived(
        filterBy ? recipes.filter(matches) : recipes
    );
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

    {#each listed as recipe (recipe)}
        {@render row(recipe)}
    {/each}

    {#if !listed.length}
        <none>None</none>
    {/if}
</group>
