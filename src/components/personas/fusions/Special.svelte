<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let   { recipes, ...panel } = $props();

    const { game } = page.data;
</script>

<FusionGroup
    title="Fuse me"
    intro="To fuse, you need the following:"
    {recipes}
    listPersonas={(ingredients) => ingredients}
    levelFilter={(ingredients) => ingredients.every(game.canFuseWith)}
    {...panel}
>

    {#snippet row(recipe)}
        <SpecialRecipe ingredients={recipe} />
    {/snippet}

</FusionGroup>
