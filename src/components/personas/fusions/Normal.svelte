<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

    let   { persona, ...panel } = $props();

    const { normalFusion } = page.data.game;
</script>

<FusionGroup
    tag="resulting-in"
    title="Fuse me"
    recipes={normalFusion.recipesFor(persona)}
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
