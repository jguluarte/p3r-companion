<script>
    import { page } from "$app/state";

    import Using from "./Using.svelte";
    import Recipes from "./Recipes.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const formula = $derived(compendium.formulaFor(persona));
    const recipesUsing = $derived(compendium.recipesUsing(persona));

    const hasFormula = $derived(game.hasFormula(persona));
    const canFuseWith = $derived(game.canFuseWith(persona));

    let isUsingChosen = $state(false);

    const isUsingShown = $derived(isUsingChosen && canFuseWith);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

<fusions {...panel}>
    {#if hasFormula}
        <tablist role="tablist">
            <button
                id="{id}-for"
                role="tab"
                aria-selected={!isUsingShown}
                onclick={showRecipesFor}
            >
                Fuse me
            </button>

            <button
                id="{id}-using"
                role="tab"
                aria-selected={isUsingShown}
                disabled={!canFuseWith}
                onclick={showRecipesUsing}
            >
                As a component
            </button>
        </tablist>
    {/if}

    {#key persona}
        {#if hasFormula}
            <Recipes
                {persona}
                recipes={formula}
                role="tabpanel"
                aria-labelledby="{id}-for"
                hidden={isUsingShown}
            />
        {/if}

        <Using
            recipes={recipesUsing}
            role={hasFormula && canFuseWith ? "tabpanel" : "group"}
            aria-labelledby={hasFormula ? `${id}-using` : undefined}
            hidden={hasFormula && !isUsingShown}
            isDisabled={!canFuseWith}
        />
    {/key}
</fusions>
