<script>
    import { page } from "$app/state";

    import Recipes from "./Recipes.svelte";
    import Prerequisites from "../Prerequisites.svelte";

    let { persona, ...panel } = $props();

    const { compendium } = page.data.game;

    const recipes = $derived(compendium.formulaFor(persona));
</script>

<fusions {...panel}>
    <Prerequisites {persona} />

    {#if recipes.length}
        {#key persona}
            <Recipes {persona} />
        {/key}
    {/if}
</fusions>
