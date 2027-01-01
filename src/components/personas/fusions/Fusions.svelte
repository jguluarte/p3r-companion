<script>
    import { page } from "$app/state";

    import Using from "./Using.svelte";
    import Recipes from "./Recipes.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;

    const id = $props.id();

    const canFuseWith = $derived(game.canFuseWith(persona));

    let isUsingChosen = $state(false);

    const isUsingShown = $derived(isUsingChosen && canFuseWith);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

<fusions {...panel}>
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

    {#key persona}
        <Recipes
            {persona}
            role="tabpanel"
            aria-labelledby="{id}-for"
            hidden={isUsingShown}
        />

        <Using
            {persona}
            role={canFuseWith ? "tabpanel" : "group"}
            aria-labelledby="{id}-using"
            hidden={!isUsingShown}
            isDisabled={!canFuseWith}
        />
    {/key}
</fusions>
