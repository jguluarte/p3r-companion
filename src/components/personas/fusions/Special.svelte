<script>
    import FusionGroup from "./Group.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let   { recipes, ...panel } = $props();
</script>

<FusionGroup
    title="Fuse me"
    intro="To fuse, you need the following:"
    {recipes}
    listPersonas={(ingredients) => ingredients}
    {...panel}
>

    {#snippet row(recipe)}
        <SpecialRecipe ingredients={recipe} />
    {/snippet}

</FusionGroup>
