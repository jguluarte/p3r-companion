<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let   { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;
</script>

<FusionGroup
    title="Fuse me"
    intro="To fuse, you need the following:"
    recipes={compendium.formulaFor(persona).filter(game.hasEveryPersona)}
    none="No recipe yet for your level and the Personas you've unlocked"
    {...panel}
>

    {#snippet row(recipe)}
        <SpecialRecipe ingredients={recipe} />
    {/snippet}

</FusionGroup>
