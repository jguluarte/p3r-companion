<script>
    import { page } from "$app/state";

    import { NameFilter } from "@components/personas/name-filter.svelte.js";

    import Ingredient from "./Ingredient.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let { persona, ...panel } = $props();

    const { normalFusion } = page.data.game;
    const filter = new NameFilter();

    const recipes = $derived(
        normalFusion.recipesFor(persona)
            .filter((pair) => filter.matchesAny(...pair))
    );
</script>

<resulting-in {...panel}>
    <title>Fuse me</title>

    {#if persona.isSpecialFusion}
        <SpecialRecipe {persona} />
    {:else}
        <input
            type="search"
            placeholder="Filter by name"
            bind:value={filter.text}
        />

        {#each recipes as pair}
            <pair>
                {#each pair as ingredient (ingredient.name)}
                    <Ingredient persona={ingredient} />
                {/each}
            </pair>
        {/each}

        {#if !recipes.length}
            <none>None</none>
        {/if}
    {/if}
</resulting-in>
