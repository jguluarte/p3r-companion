<script>
    import { page } from "$app/state";

    import Using from "./Using.svelte";
    import Recipes from "./Recipes.svelte";

    let { persona, ...panel } = $props();

    const { game } = page.data;

    const id = $props.id();

    const recipesUsing = $derived(game.recipesUsing(persona));
    const isComponent = $derived(recipesUsing.length > 0);

    let isUsingChosen = $state(false);
    let isUsingOpen = $state(false);

    const choose = (isUsing) => {
        isUsingChosen = isUsing;
        isUsingOpen = isUsing;
    };

    const showRecipesFor = () => choose(false);
    const showRecipesUsing = () => {
        if (isComponent) choose(true);
    };

    let shownPersona;

    $effect.pre(() => {
        if (persona === shownPersona) return;

        shownPersona = persona;
        isUsingOpen = isUsingChosen && isComponent;
    });
</script>

<fusions {...panel}>
    <tablist role="tablist">
        <button
            id="{id}-for"
            role="tab"
            aria-selected={!isUsingOpen}
            onclick={showRecipesFor}
        >
            Fuse me
        </button>

        <button
            id="{id}-using"
            role="tab"
            aria-selected={isUsingOpen}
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
            hidden={isUsingOpen}
        />

        <Using
            recipes={recipesUsing}
            role={isComponent ? "tabpanel" : "group"}
            aria-labelledby="{id}-using"
            aria-disabled={!isComponent}
            hidden={!isUsingOpen}
        />
    {/key}
</fusions>
