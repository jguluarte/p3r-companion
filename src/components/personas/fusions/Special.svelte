<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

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
        <special-recipe>
            {#each recipe as ingredient (ingredient.name)}
                <Ingredient persona={ingredient} />
            {/each}
        </special-recipe>
    {/snippet}

</FusionGroup>
