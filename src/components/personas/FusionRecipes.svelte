<script>
    import { page } from "$app/state";

    import { FUSION } from "@constants";

    import Ingredient from "./Ingredient.svelte";
    import FusionGroup from "./FusionGroup.svelte";
    import PersonaLink from "./PersonaLink.svelte";

    let { persona, ...panel } = $props();

    const id = $props.id();

    const { normalFusion, compendium } = page.data.game;

    const _map = new Map([
        [FUSION.normal, {
            recipes:  () => normalFusion.recipesFor(persona),
            row:      pair,
            filterBy: (ingredients) => ingredients,
        }],
        [FUSION.special, {
            recipes:  () => [persona.recipe],
            row:      specialRecipe,
        }],
    ]);

    const resultingIn = $derived(
        _map.get(persona.fusionType)
    );

    let isUsingChosen = $state(false);

    const showRecipesFor = () => isUsingChosen = false;
    const showRecipesUsing = () => isUsingChosen = true;
</script>

{#snippet ingredients(recipe)}
    {#each recipe as ingredient (ingredient.name)}
        <Ingredient persona={ingredient} />
    {/each}
{/snippet}

{#snippet pair(recipe)}
    <pair>{@render ingredients(recipe)}</pair>
{/snippet}

{#snippet specialRecipe(recipe)}
    <special-recipe>{@render ingredients(recipe)}</special-recipe>
{/snippet}

{#snippet fusion({ partner, result })}
    <fusion>
        <Ingredient persona={partner} />

        <result
            data-arcana={result.arcana.name}
            data-registered={compendium.has(result)}
        >
            <name><PersonaLink persona={result} /></name>
            <arcana>{result.arcana.name}</arcana>
            <level>Lvl {result.level}</level>
        </result>
    </fusion>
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
            tag="resulting-in"
            title="Fuse me"
            recipes={resultingIn.recipes()}
            row={resultingIn.row}
            filterBy={resultingIn.filterBy}
            role="tabpanel"
            aria-labelledby="{id}-for"
            hidden={isUsingChosen}
        />

        <FusionGroup
            tag="starting-from"
            title="As a component"
            recipes={normalFusion.recipesUsing(persona)}
            row={fusion}
            filterBy={({ partner, result }) => [partner, result]}
            role="tabpanel"
            aria-labelledby="{id}-using"
            hidden={!isUsingChosen}
        />
    {/key}
</fusions>
