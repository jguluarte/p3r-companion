<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let   { persona, ...panel } = $props();

    const { compendium } = page.data.game;
</script>

<FusionGroup
    title="Fuse me"
    intro="To fuse, you need the following:"
    recipes={compendium.formulaFor(persona)}
    {...panel}
>

    {#snippet row(recipe)}
        <SpecialRecipe ingredients={recipe} />
    {/snippet}

</FusionGroup>
