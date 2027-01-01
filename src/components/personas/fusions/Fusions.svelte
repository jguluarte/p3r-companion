<script>
    import { page } from "$app/state";

    import Using from "./Using.svelte";
    import Recipes from "./Recipes.svelte";
    import Prerequisites from "../Prerequisites.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const isLocked = $derived(!game.hasMetPrerequisites(persona));

    const recipes = $derived(compendium.formulaFor(persona));
    const uses = $derived(isLocked ? [] : compendium.recipesUsing(persona));

    const hasTabs = $derived(recipes.length > 0 && uses.length > 0);

    let isUsingChosen = $state(false);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

<fusions {...panel}>
    {#if isLocked}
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
        {#if recipes.length}
            <Recipes
                {persona}
                {recipes}
                role={hasTabs ? "tabpanel" : undefined}
                aria-labelledby={hasTabs ? `${id}-for` : undefined}
                hidden={hasTabs && isUsingChosen}
            />
        {/if}

        {#if uses.length}
            <Using
                recipes={uses}
                role={hasTabs ? "tabpanel" : undefined}
                aria-labelledby={hasTabs ? `${id}-using` : undefined}
                hidden={hasTabs && !isUsingChosen}
            />
        {/if}
    {/key}
</fusions>
