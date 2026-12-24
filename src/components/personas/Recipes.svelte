<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";

    let { persona } = $props();

    const { normalFusion, compendium } = page.data.game;

    const recipes = $derived(
        normalFusion.recipesFor(persona)
    );
</script>

<recipes>
    <title>Recipes for {persona.name}</title>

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
