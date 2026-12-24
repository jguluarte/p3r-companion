<script>
    import Recipes from "./Recipes.svelte";
    import RecipesUsing from "./RecipesUsing.svelte";

    let { persona } = $props();

    const id = $props.id();

    let isUsingChosen = $state(false);

    const isUsingShown = $derived(isUsingChosen || persona.isSpecialFusion);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

<fusion-recipes>
    <tablist role="tablist">
        {#if !persona.isSpecialFusion}
            <button
                id="{id}-for"
                role="tab"
                aria-selected={!isUsingShown}
                onclick={showRecipesFor}
            >
                Recipes for
            </button>
        {/if}

        <button
            id="{id}-using"
            role="tab"
            aria-selected={isUsingShown}
            onclick={showRecipesUsing}
        >
            Recipes using
        </button>
    </tablist>

    {#key persona}
        {#if !persona.isSpecialFusion}
            <tabpanel
                role="tabpanel"
                aria-labelledby="{id}-for"
                hidden={isUsingShown}
            >
                <Recipes {persona} />
            </tabpanel>
        {/if}

        <tabpanel
            role="tabpanel"
            aria-labelledby="{id}-using"
            hidden={!isUsingShown}
        >
            <RecipesUsing {persona} />
        </tabpanel>
    {/key}
</fusion-recipes>
