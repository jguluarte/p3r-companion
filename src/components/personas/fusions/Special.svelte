<script>
    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

    let { persona, ...panel } = $props();
</script>

<FusionGroup
    tag="resulting-in"
    title="Fuse me"
    recipes={[persona.recipe]}
    {...panel}
>

    {#snippet row(recipe)}
        <special-recipe>
            {#each recipe as ingredient (ingredient.name)}
                <Ingredient persona={ingredient} />
            {/each}
        </special-recipe>
    {/snippet}

</FusionGroup>
