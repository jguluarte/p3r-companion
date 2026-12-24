<script>
    import { page } from "$app/state";

    import { NameFilter } from "@components/personas/name-filter.svelte.js";

    import PersonaLink from "./PersonaLink.svelte";

    let { persona } = $props();

    const { normalFusion, compendium } = page.data.game;
    const filter = new NameFilter();

    const recipes = $derived(
        normalFusion.recipesFor(persona)
            .filter((pair) => filter.matchesAny(...pair))
    );
</script>

<recipes>
    <title>Recipes for {persona.name}</title>

    <input
        type="search"
        placeholder="Filter by name"
        bind:value={filter.text}
    />

    {#each recipes as pair}
        <pair>
            {#each pair as ingredient (ingredient.name)}
                <ingredient
                    data-arcana={ingredient.arcana.name}
                    data-registered={compendium.has(ingredient)}
                >
                    <name><PersonaLink persona={ingredient} /></name>
                    <arcana>{ingredient.arcana.name}</arcana>
                    <level>Lvl {ingredient.level}</level>
                </ingredient>
            {/each}
        </pair>
    {/each}

    {#if !recipes.length}
        <none>None</none>
    {/if}
</recipes>
