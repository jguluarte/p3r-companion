<script>
    import { page } from "$app/state";

    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();

    const { normalFusion, compendium } = page.data.game;

    const isFromRegistered = (pair) =>
        pair.every((ingredient) => compendium.has(ingredient));

    const recipes = $derived(
        normalFusion.recipesFor(persona)
    );

    const fromRegistered = $derived(
        recipes.filter((pair) => isFromRegistered(pair))
    );

    const withUnregistered = $derived(
        recipes.filter((pair) => !isFromRegistered(pair))
    );
</script>

{#each fromRegistered as pair}
    <pair>
        {#each pair as ingredient (ingredient.name)}
            <Ingredient persona={ingredient} />
        {/each}
    </pair>
{/each}

{#if withUnregistered.length}
    <hidden-pairs>
        Hidden until registered: {withUnregistered.length}
    </hidden-pairs>
{/if}

{#if !recipes.length}
    <none>None</none>
{/if}
