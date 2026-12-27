<script>
    import Ingredient from "./Ingredient.svelte";

    let { ingredients } = $props();
</script>

<pair>
    {#each ingredients as ingredient (ingredient.name)}
        <Ingredient persona={ingredient} />
    {/each}
</pair>
