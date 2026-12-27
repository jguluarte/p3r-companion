<script>
    import Ingredient from "./Ingredient.svelte";

    let { ingredients } = $props();
</script>

<special-recipe>
    {#each ingredients as ingredient (ingredient.name)}
        <Ingredient persona={ingredient} />
    {/each}
</special-recipe>
