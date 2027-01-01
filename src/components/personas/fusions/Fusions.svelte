<script>
    import { page } from "$app/state";

    import Using from "./Using.svelte";
    import Recipes from "./Recipes.svelte";
    import Prerequisites from "../Prerequisites.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const formula = $derived(compendium.formulaFor(persona));
    const recipesUsing = $derived(
        game.hasMetPrerequisites(persona)
            ? compendium.recipesUsing(persona)
            : []
    );

    const hasTabs = $derived(formula.length > 0 && recipesUsing.length > 0);

    let isUsingChosen = $state(false);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

<fusions {...panel}>
    {#if !game.hasMetPrerequisites(persona)}
        <Prerequisites {persona} />
    {/if}

    {#if hasTabs}
        <tablist role="tablist">
            <button
                id="{id}-for"
                role="tab"
                aria-selected={!isUsingChosen}
                onclick={showRecipesFor}
            >
                Fuse me
            </button>

            <button
                id="{id}-using"
                role="tab"
                aria-selected={isUsingChosen}
                onclick={showRecipesUsing}
            >
                As a component
            </button>
        </tablist>
    {/if}

    {#key persona}
        {#if formula.length}
            <Recipes
                {persona}
                recipes={formula}
                role={hasTabs ? "tabpanel" : undefined}
                aria-labelledby={hasTabs ? `${id}-for` : undefined}
                hidden={hasTabs && isUsingChosen}
            />
        {/if}

        {#if recipesUsing.length}
            <Using
                recipes={recipesUsing}
                role={hasTabs ? "tabpanel" : undefined}
                aria-labelledby={hasTabs ? `${id}-using` : undefined}
                hidden={hasTabs && !isUsingChosen}
            />
        {/if}
    {/key}
</fusions>
