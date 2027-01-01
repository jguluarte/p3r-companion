<script>
    import { page } from "$app/state";

    import Recipes from "./Recipes.svelte";
    import Prerequisites from "../Prerequisites.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const hasRecipe = $derived(
        compendium.formulaFor(persona).some(game.areAvailable)
    );
</script>

<fusions {...panel}>
    <Prerequisites {persona} />

    {#if hasRecipe}
        {#key persona}
            <Recipes {persona} />
        {/key}
    {/if}
</fusions>
