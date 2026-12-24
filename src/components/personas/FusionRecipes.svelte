<script>
    import { page } from "$app/state";

    import { FUSION } from "@constants";

    import Ingredient from "./Ingredient.svelte";
    import FusionGroup from "./FusionGroup.svelte";
    import PersonaLink from "./PersonaLink.svelte";

    let { persona, ...panel } = $props();

    const id = $props.id();

    const { normalFusion, compendium } = page.data.game;

    const normalRecipes = (persona) => ({
        recipes: normalFusion.recipesFor(persona),
        row: pair,
        filterBy: (ingredients) => ingredients,
    });

    const specialRecipe = (persona) => ({
        recipes: [persona.recipe],
        row: fixedIngredients,
    });

    const _map = new Map([
        [FUSION.normal,  normalRecipes],
        [FUSION.special, specialRecipe],
    ]);

    const recipesFor = $derived(
        _map.get(persona.fusionType)
    );

    let isUsingChosen = $state(false);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

{#snippet pair(ingredients)}
    <pair>
        {#each ingredients as ingredient (ingredient.name)}
            <Ingredient persona={ingredient} />
        {/each}
    </pair>
{/snippet}

{#snippet fixedIngredients(ingredients)}
    <special-recipe>
        {#each ingredients as ingredient (ingredient.name)}
            <Ingredient persona={ingredient} />
        {/each}
    </special-recipe>
{/snippet}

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
        <FusionGroup
            element="resulting-in"
            title="Fuse me"
            {...recipesFor(persona)}
            role="tabpanel"
            aria-labelledby="{id}-for"
            hidden={isUsingChosen}
        />

        <FusionGroup
            element="starting-from"
            title="As a component"
            recipes={normalFusion.recipesUsing(persona)}
            filterBy={({ partner, result }) => [partner, result]}
            role="tabpanel"
            aria-labelledby="{id}-using"
            hidden={!isUsingChosen}
        >
            {#snippet row({ partner, result })}
                <fusion>
                    <Ingredient persona={partner} />

                    <result
                        data-arcana={result.arcana}
                        data-registered={compendium.has(result)}
                    >
                        <name><PersonaLink persona={result} /></name>
                        <arcana>{result.arcana}</arcana>
                        <level>Lvl {result.level}</level>
                    </result>
                </fusion>
            {/snippet}
        </FusionGroup>
    {/key}
</fusions>
