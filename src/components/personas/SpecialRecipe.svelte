<script>
    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();
</script>

<special-recipe>
    {#each persona.recipe as ingredient (ingredient.name)}
        <Ingredient persona={ingredient} />
    {/each}
</special-recipe>
