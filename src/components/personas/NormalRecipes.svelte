<script>
    import { page } from "$app/state";

    import Ingredient from "./Ingredient.svelte";

    let { persona } = $props();

    const { normalFusion } = page.data.game;

    const recipes = $derived(
        normalFusion.recipesFor(persona)
    );
</script>

{#each recipes as pair}
    <pair>
        {#each pair as ingredient (ingredient.name)}
            <Ingredient persona={ingredient} />
        {/each}
    </pair>
{/each}

{#if !recipes.length}
    <none>None</none>
{/if}
