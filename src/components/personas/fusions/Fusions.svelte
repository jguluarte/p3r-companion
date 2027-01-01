<script>
    import { page } from "$app/state";

    import Recipes from "./Recipes.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;

    const id = $props.id();

    const formula = $derived(game.formulaFor(persona));
    const recipesUsing = $derived(game.recipesUsing(persona));
    const isComponent = $derived(recipesUsing.length > 0);

    let isAsComponentChosen = $state(false);

    let showAsComponent = $state(false);
    const showFuseMe = $derived(!showAsComponent);

    function openFuseMe() {
        isAsComponentChosen = false;
        showAsComponent = false;
    }

    function openAsComponent() {
        if (!isComponent) return;

        isAsComponentChosen = true;
        showAsComponent = true;
    }

    let shownPersona;

    $effect.pre(() => {
        if (persona === shownPersona) return;

        shownPersona = persona;
        showAsComponent = isAsComponentChosen && isComponent;
    });
</script>

<fusions {...panel}>
    <tablist role="tablist">
        <button
            id="{id}-fuse-me"
            role="tab"
            aria-selected={showFuseMe}
            onclick={openFuseMe}
        >
            Fuse me
        </button>

        <button
            id="{id}-as-component"
            role="tab"
            aria-selected={showAsComponent}
            aria-disabled={!isComponent}
            onclick={openAsComponent}
        >
            As a component
        </button>
    </tablist>

    {#key persona}
        <group
            role="tabpanel"
            aria-labelledby="{id}-fuse-me"
            hidden={!showFuseMe}
        >
            <title>Fuse me</title>

            {#if persona.isSpecialFusion}
                <SpecialRecipe ingredients={formula[0]} />
            {:else}
                <Recipes operator="plus" recipes={formula} />
            {/if}
        </group>

        <group
            role={isComponent ? "tabpanel" : "group"}
            aria-labelledby="{id}-as-component"
            aria-disabled={!isComponent}
            hidden={!showAsComponent}
        >
            <title>As a component</title>

            <Recipes operator="equals" recipes={recipesUsing} />
        </group>
    {/key}
</fusions>
