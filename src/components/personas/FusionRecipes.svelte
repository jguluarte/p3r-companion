<script>
    import { FUSION } from "@constants";

    import Recipes from "./Recipes.svelte";
    import RecipesUsing from "./RecipesUsing.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let { persona } = $props();

    const id = $props.id();

    const _map = new Map([
        [FUSION.normal,  Recipes],
        [FUSION.special, SpecialRecipe],
    ]);

    const RecipesFor = $derived(
        _map.get(persona.fusionType)
    );

    let isUsingChosen = $state(false);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

<fusion-recipes>
    <tablist role="tablist">
        <button
            id="{id}-for"
            role="tab"
            aria-selected={!isUsingChosen}
            onclick={showRecipesFor}
        >
            Recipes for
        </button>

        <button
            id="{id}-using"
            role="tab"
            aria-selected={isUsingChosen}
            onclick={showRecipesUsing}
        >
            Recipes using
        </button>
    </tablist>

    {#key persona}
        <tabpanel
            role="tabpanel"
            aria-labelledby="{id}-for"
            hidden={isUsingChosen}
        >
            <RecipesFor {persona} />
        </tabpanel>

        <tabpanel
            role="tabpanel"
            aria-labelledby="{id}-using"
            hidden={!isUsingChosen}
        >
            <RecipesUsing {persona} />
        </tabpanel>
    {/key}
</fusion-recipes>
