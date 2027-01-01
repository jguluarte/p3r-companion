<script>
    import { page } from "$app/state";

    import Recipes from "./Recipes.svelte";
    import Prerequisites from "../Prerequisites.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;

    const recipes = $derived(game.availableFormulaFor(persona));
</script>

<fusions {...panel}>
    <Prerequisites {persona} />

    {#if recipes.length}
        {#key persona}
            <Recipes {persona} />
        {/key}
    {/if}
</fusions>
