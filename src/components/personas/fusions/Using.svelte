<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import CompendiumCard from "../CompendiumCard.svelte";

    let   { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const listPersonas = ({ partner, result }) => [partner, result];
    const isAvailable = (recipe) =>
        game.hasReachedLevel(recipe.result.level) &&
        game.areAvailable(listPersonas(recipe));
</script>

<FusionGroup
    title="As a component"
    recipes={compendium.recipesUsing(persona).filter(isAvailable)}
    filterBy={listPersonas}
    {...panel}
>

    {#snippet row({ partner, result })}
        <fusion>
            <Ingredient persona={partner} />
            <operator></operator>

            <result data-arcana={result.arcana}>
                <CompendiumCard persona={result} />
                <name><PersonaLink persona={result} /></name>
                <arcana>{result.arcana}</arcana>
                <level>Lvl {result.level}</level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
