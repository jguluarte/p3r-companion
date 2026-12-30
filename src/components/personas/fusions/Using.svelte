<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import CompendiumCard from "../CompendiumCard.svelte";

    let   { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const personasIn = ({ partner, result }) => [partner, result];
    const isListed = (use) => game.hasEveryPersona(personasIn(use));
</script>

<FusionGroup
    title="As a component"
    recipes={compendium.recipesUsing(persona).filter(isListed)}
    filterBy={personasIn}
    none="No recipe yet for your level and the Personas you've registered"
    {...panel}
>

    {#snippet row({ partner, result })}
        <fusion>
            <Ingredient persona={partner} />

            <result data-arcana={result.arcana}>
                <CompendiumCard persona={result} />
                <name><PersonaLink persona={result} /></name>
                <arcana>{result.arcana}</arcana>
                <level>Lvl {result.level}</level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
