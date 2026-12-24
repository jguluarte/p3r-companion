<script>
    import { page } from "$app/state";

    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const recipe = $derived(
        persona.recipe.map((name) => game.persona(name))
    );
</script>

<special-recipe>
    <title>Recipe for {persona.name}</title>

    {#each recipe as ingredient (ingredient.name)}
        <Ingredient persona={ingredient} />
    {/each}
</special-recipe>
