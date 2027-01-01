<script>
    import Recipe from "./Recipe.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { operator, recipes } = $props();

    const filter = new NameFilter();
    const searchFilter = (personas) => filter.matchesAny(...personas);
</script>

{#if recipes.length}
    <NameSearch {filter} />
{/if}

{#each recipes.filter(searchFilter) as personas (personas)}
    <Recipe {operator} {personas} />
{:else}
    <none>{recipes.length ? "None" : "Keep leveling!"}</none>
{/each}
