<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

    let   { persona, ...panel } = $props();

    const { personas } = page.data;
</script>

<FusionGroup
    title="Fuse me"
    recipes={[persona.recipe]}
    {...panel}
>

    {#snippet row(recipe)}
        <special-recipe>
            {#each recipe as name (name)}
                <Ingredient persona={personas.get(name)} />
            {/each}
        </special-recipe>
    {/snippet}

</FusionGroup>
