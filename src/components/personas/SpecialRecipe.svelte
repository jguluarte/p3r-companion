<script>
    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();
</script>

<special-recipe>
    <title>Fuse me</title>

    {#each persona.recipe as ingredient (ingredient.name)}
        <Ingredient persona={ingredient} />
    {/each}
</special-recipe>
