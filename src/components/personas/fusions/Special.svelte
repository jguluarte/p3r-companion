<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

    let   { persona, ...panel } = $props();

    const { personas } = page.data;
</script>

<FusionGroup
    title="Fuse me"
    intro="To fuse, you need the following:"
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
