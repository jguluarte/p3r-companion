<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";

    let   { persona, ...panel } = $props();

    const { normalFusion } = page.data;

    const recipes = $derived(normalFusion.recipesFor(persona));
    const ways = $derived(recipes.length === 1 ? "way" : "ways");

    const count = $derived(
        `${recipes.length} ${ways} to fuse ${persona.name}`
    );
</script>

<FusionGroup
    title="Fuse me"
    intro={recipes.length ? count : undefined}
    {recipes}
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
