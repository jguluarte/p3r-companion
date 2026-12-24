<script>
    import Recipes from "./Recipes.svelte";
    import RecipesUsing from "./RecipesUsing.svelte";

    let { persona, ...panel } = $props();

    const id = $props.id();

    let isUsingChosen = $state(false);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

<fusions {...panel}>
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

    {#key persona}
        <Recipes
            {persona}
            role="tabpanel"
            aria-labelledby="{id}-for"
            hidden={isUsingChosen}
        />

        <RecipesUsing
            {persona}
            role="tabpanel"
            aria-labelledby="{id}-using"
            hidden={!isUsingChosen}
        />
    {/key}
</fusions>
