<script>
    import { NameFilter } from "@components/personas/name-filter.svelte.js";

    let { element, title, recipes, row, filterBy, ...panel } = $props();

    const filter = new NameFilter();

    const matches = (recipe) => filter.matchesAny(...filterBy(recipe));

    const listed = $derived(
        filterBy ? recipes.filter(matches) : recipes
    );
</script>

<svelte:element this={element} {...panel}>
    <title>{title}</title>

    {#if filterBy}
        <input
            type="search"
            placeholder="Filter by name"
            bind:value={filter.text}
        />
    {/if}

    {#each listed as recipe}
        {@render row(recipe)}
    {/each}

    {#if !listed.length}
        <none>None</none>
    {/if}
</svelte:element>
