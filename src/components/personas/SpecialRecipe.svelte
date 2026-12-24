<script>
    import { page } from "$app/state";

    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const recipe = $derived(
        persona.recipe.map((name) => game.persona(name))
    );

    const registered = $derived(
        recipe.filter((ingredient) => game.compendium.has(ingredient))
    );

    const unregistered = $derived(
        recipe.filter((ingredient) => !game.compendium.has(ingredient))
    );
</script>

{#each registered as ingredient (ingredient.name)}
    <Ingredient persona={ingredient} />
{/each}

{#if unregistered.length}
    <hidden-ingredients>
        Hidden until registered: {unregistered.length}
    </hidden-ingredients>
{/if}
