<script>
    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

    let { persona, ...panel } = $props();
</script>

<FusionGroup
    title="Fuse me"
    intro="To fuse {persona.name}, you will need all of the following:"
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
