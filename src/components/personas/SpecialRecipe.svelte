<script>
    import { page } from "$app/state";

    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const ingredients = $derived(
        game.ingredientsOf(persona)
    );
</script>

<special-recipe>
    <title>Recipe for {persona.name}</title>

    {#each ingredients as ingredient (ingredient.name)}
        <Ingredient persona={ingredient} />
    {/each}
</special-recipe>
