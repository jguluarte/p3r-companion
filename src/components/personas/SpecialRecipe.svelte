<script>
    import { page } from "$app/state";

    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const recipe = $derived(
        persona.recipe.map((name) => game.persona(name))
    );
</script>

{#each recipe as ingredient (ingredient.name)}
    <Ingredient persona={ingredient} />
{/each}
