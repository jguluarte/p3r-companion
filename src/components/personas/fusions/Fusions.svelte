<script>
    import { untrack } from "svelte";
    import { page } from "$app/state";

    import Using from "./Using.svelte";
    import Recipes from "./Recipes.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;

    const id = $props.id();

    const recipesUsing = $derived(game.recipesUsing(persona));
    const isComponent = $derived(recipesUsing.length > 0);

    let isUsingChosen = $state(false);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => {
        if (isComponent) isUsingChosen = true;
    };

    const leaveDisabledTab = () => {
        if (!isComponent) isUsingChosen = false;
    };

    // Only the next Persona leaves it: a lower level keeps the tab open
    $effect.pre(() => {
        persona;
        untrack(leaveDisabledTab);
    });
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
            aria-disabled={!isComponent}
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

        <Using
            recipes={recipesUsing}
            role={isComponent ? "tabpanel" : "group"}
            aria-labelledby="{id}-using"
            aria-disabled={!isComponent}
            hidden={!isUsingChosen}
        />
    {/key}
</fusions>
