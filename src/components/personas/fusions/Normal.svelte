<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

    let   { persona, ...panel } = $props();

    const { compendium } = page.data.game;
</script>

<FusionGroup
    title="Fuse me"
    recipes={compendium.recipesFor(persona)}
    filterBy={(pair) => pair}
    {...panel}
>

    {#snippet row(pair)}
        <pair>
            {#each pair as ingredient (ingredient.name)}
                <Ingredient persona={ingredient} />
            {/each}
        </pair>
    {/snippet}

</FusionGroup>
